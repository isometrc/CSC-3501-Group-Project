// http package needed to create the web server to serve index.html
// A web server is only needed for the development environment.
// On the remote github.io page, index.html will be served by github's web server.
const http = require("http");

// Filesystem package needed to read scripts and send its data to the client.
const fs = require('fs');
var indexFileData = fs.readFileSync("index.html");
circuitProcessorFileData = fs.readFileSync("circuit-processor.js");
circuitComponentsFileData = fs.readFileSync("circuit-components.js");

// Creates a web server and serves index.html
const server = http.createServer((request, response) => {
    if (request.url.endsWith("circuit-processor.js")) {
        response.writeHead(200, {"content-type": "text/javascript"});
        response.end(circuitProcessorFileData);
    } else if (request.url.endsWith("circuit-components.js")) {
        response.writeHead(200, {"content-type": "text/javascript"});
        response.end(circuitComponentsFileData);
    } else {
        response.writeHead(200, {"content-type": "text/html"});
        response.end(indexFileData);
    }
});

// Starts the web server. It will listen on port 8080 of any available interface.
server.listen(8080);