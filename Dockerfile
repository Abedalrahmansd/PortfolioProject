# Portfolio (plain HTML/CSS/JS, no build step), served by a tiny Caddy on :8080.
# From infra/templates/Dockerfile.static; deployed by the server when main moves.
FROM caddy:2-alpine
# The image lets caddy bind ports below 1024 through a file capability; our containers
# drop every capability, and Linux then refuses to start such a binary ("operation not
# permitted"). Port 8080 needs none, so remove it.
RUN apk add --no-cache libcap && setcap -r /usr/bin/caddy && apk del libcap
COPY . /srv
RUN rm -f /srv/Dockerfile /srv/.dockerignore \
 && printf ':8080 {\n\troot * /srv\n\theader /sw.js Cache-Control "no-cache"\n\t@trail path_regexp trail ^(/.+)/$\n\tredir @trail {re.trail.1}{?query} 308\n\t@renamed path /projects/ssociety-campus /projects/ssociety-campus.html\n\tredir @renamed /projects/uniside{?query} 301\n\ttry_files {path} {path}.html {path}/\n\tfile_server\n\thandle_errors 404 {\n\t\trewrite * /404.html\n\t\tfile_server\n\t}\n}\n' > /etc/caddy/Caddyfile
EXPOSE 8080
