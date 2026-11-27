require('dotenv').config();

const express = require('express');
const cors = require('cors');
const dns = require('dns');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use('/public', express.static(process.cwd() + '/public'));

// Store shortened URLs
const urls = [];
let counter = 1;

// Homepage
app.get('/', function(req, res) {
    res.sendFile(process.cwd() + '/views/index.html');
});

// Hello API
app.get('/api/hello', function(req, res) {
    res.json({ greeting: 'hello API' });
});

// Create shortened URL
app.post('/api/shorturl', function(req, res) {

    const originalUrl = req.body.url;
    let parsedUrl;

    try {
        parsedUrl = new URL(originalUrl);

        if (!/^https?:\/\//i.test(originalUrl)) {
            return res.json({ error: 'invalid url' });
        }

    } catch (err) {
        return res.json({ error: 'invalid url' });
    }

    dns.lookup(parsedUrl.hostname, function(err) {

        if (err) {
            return res.json({ error: 'invalid url' });
        }

        const existing = urls.find(
            item => item.original_url === originalUrl
        );

        if (existing) {
            return res.json(existing);
        }

        const newUrl = {
            original_url: originalUrl,
            short_url: counter++
        };

        urls.push(newUrl);

        res.json(newUrl);
    });
});

// Redirect to original URL
app.get('/api/shorturl/:short_url', function(req, res) {

    const shortUrl = Number(req.params.short_url);

    const found = urls.find(
        item => item.short_url === shortUrl
    );

    if (!found) {
        return res.json({ error: 'No short URL found' });
    }

    res.redirect(found.original_url);
});

// Start server
app.listen(port, function() {
    console.log('Your app is listening on port ' + port);
});