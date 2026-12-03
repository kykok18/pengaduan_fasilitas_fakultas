'use strict';

const http = require('node:http');
const { URL } = require('node:url');
const { timingSafeEqual } = require('node:crypto');

const HOST = '127.0.0.1';
const PORT = Number.parseInt(process.env.SSE_PORT || '3001', 10);
const INTERNAL_SECRET = process.env.SSE_INTERNAL_SECRET || '';
const HEARTBEAT_INTERVAL_MS = 20_000;
const MAX_BODY_BYTES = 64 * 1024;

// Map berdasarkan ID pengaduan.
const clients = new Map();

function validId(value) {
    return typeof value === 'string' &&
        /^[1-9]\d*$/.test(value) &&
        Number.isSafeInteger(Number(value));
}

function sendJson(res, status, payload) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'Connection': 'close'
    });
    res.end(JSON.stringify(payload));
}

function validSecret(provided) {
    if (!INTERNAL_SECRET || typeof provided !== 'string') {
        return false;
    }

    const expected = Buffer.from(INTERNAL_SECRET);
    const actual = Buffer.from(provided);

    return expected.length === actual.length &&
        timingSafeEqual(expected, actual);
}

function addClient(complaintId, client) {
    if (!clients.has(complaintId)) {
        clients.set(complaintId, new Set());
    }

    clients.get(complaintId).add(client);
}

function removeClient(complaintId, client) {
    const room = clients.get(complaintId);
    if (!room) return;

    room.delete(client);

    if (room.size === 0) {
        clients.delete(complaintId);
    }
}

function writeToClient(complaintId, client, data) {
    const response = client.response;

    if (
        response.destroyed ||
        response.writableEnded ||
        !response.writable
    ) {
        removeClient(complaintId, client);
        return false;
    }

    try {
        response.write(data);
        return true;
    } catch (error) {
        removeClient(complaintId, client);

        if (!response.destroyed) {
            response.destroy();
        }

        return false;
    }
}

function handleStream(req, res) {
    // Identitas ini diteruskan Nginx setelah autentikasi PHP berhasil.
    const userId = req.headers['x-authenticated-user-id'];
    const complaintId = req.headers['x-complaint-id'];

    if (!validId(userId) || !validId(complaintId)) {
        return sendJson(res, 403, {
            status: 'error',
            message: 'Akses stream ditolak'
        });
    }

    const numericComplaintId = Number(complaintId);
    const client = {
        response: res,
        userId: Number(userId)
    };

    res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no'
    });

    res.flushHeaders();
    res.write('retry: 3000\n\n');
    res.write(': connected\n\n');

    addClient(numericComplaintId, client);

    res.on('close', () => {
        removeClient(numericComplaintId, client);
    });

    res.on('error', () => {
        removeClient(numericComplaintId, client);
    });
}

async function readBody(req) {
    const chunks = [];
    let size = 0;

    for await (const chunk of req) {
        size += chunk.length;

        if (size > MAX_BODY_BYTES) {
            const error = new Error('Payload terlalu besar');
            error.statusCode = 413;
            throw error;
        }

        chunks.push(chunk);
    }

    return Buffer.concat(chunks).toString('utf8');
}

async function handlePublish(req, res) {
    if (!validSecret(req.headers['x-internal-secret'])) {
        return sendJson(res, 403, {
            status: 'error',
            message: 'Akses internal ditolak'
        });
    }

    let payload;

    try {
        payload = JSON.parse(await readBody(req));
    } catch (error) {
        return sendJson(res, error.statusCode || 400, {
            status: 'error',
            message: 'Payload JSON tidak valid'
        });
    }

    const complaintId = Number(payload?.id_pengaduan);
    const comment = payload?.komentar;
    const totalComments = Number(payload?.total_komentar);
    const commentId = Number(comment?.id_komentar);

    const validation = {
        complaintIdValid: Number.isSafeInteger(complaintId) && complaintId > 0,
        commentIdValid: Number.isSafeInteger(commentId) && commentId > 0,
        totalCommentsValid: Number.isSafeInteger(totalComments) && totalComments >= 0,
        commentObjectValid: Boolean(comment && typeof comment === 'object' && !Array.isArray(comment)),
        namaValid: typeof comment?.nama === 'string',
        isiKomentarValid: typeof comment?.isi_komentar === 'string',
        createdAtValid: typeof comment?.created_at === 'string'
    };

    if (Object.values(validation).some(valid => !valid)) {
        console.error('[SSE] Payload validation failed:', JSON.stringify(validation));

        return sendJson(res, 400, {
            status: 'error',
            message: 'Struktur event komentar tidak valid'
        });
    }

    const room = clients.get(complaintId);
    let delivered = 0;

    if (room) {
        const data = JSON.stringify({
            id_pengaduan: complaintId,
            komentar: {
                id_komentar: commentId,
                nama: comment.nama,
                isi_komentar: comment.isi_komentar,
                created_at: comment.created_at
            },
            total_komentar: totalComments
        });

        const event =
            `id: ${commentId}\n` +
            `event: komentar_baru\n` +
            `data: ${data}\n\n`;

        for (const client of room) {
            if (writeToClient(complaintId, client, event)) {
                delivered++;
            }
        }
    }

    return sendJson(res, 202, {
        status: 'accepted',
        delivered
    });
}

const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${HOST}:${PORT}`);

    if (req.method === 'GET' && url.pathname === '/stream/komentar') {
        return handleStream(req, res);
    }

    if (req.method === 'POST' && url.pathname === '/internal/publish') {
        return handlePublish(req, res);
    }

    return sendJson(res, 404, {
        status: 'error',
        message: 'Endpoint tidak ditemukan'
    });
});

server.on('clientError', (error, socket) => {
    console.error(
        '[SSE] HTTP parser error:',
        error.code || '(tanpa kode)',
        error.message
    );

    if (socket.writable) {
        socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
    }
});

server.headersTimeout = 15_000;
server.requestTimeout = 30_000;
server.keepAliveTimeout = 5_000;

const heartbeat = setInterval(() => {
    for (const [complaintId, room] of clients) {
        for (const client of room) {
            writeToClient(complaintId, client, ': heartbeat\n\n');
        }
    }
}, HEARTBEAT_INTERVAL_MS);

heartbeat.unref();

server.listen(PORT, HOST, () => {
    console.log(`SSE server listening on http://${HOST}:${PORT}`);
});

function shutdown(signal) {
    console.log(`Received ${signal}, closing SSE server`);

    clearInterval(heartbeat);

    for (const room of clients.values()) {
        for (const client of room) {
            client.response.end();
        }
    }

    clients.clear();

    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
