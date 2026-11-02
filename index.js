// http package needed to create the web server to serve index.html
// A web server is only needed for the development environment.
// On the remote github.io page, index.html will be served by github's web server.
const http = require('http')

// Creates a web server and serves some text as a test.
const server = http.createServer((request, response) => {
    response.end("Hello World.");
});

// Starts the web server. It will listen on port 8080 of any available interface.
server.listen(8080);