FROM golang:1.23-alpine

RUN addgroup -S sandbox && adduser -S sandbox -G sandbox

WORKDIR /app
RUN chown sandbox:sandbox /app

USER sandbox

CMD ["sh", "-c", "echo $CODE | base64 -d > /tmp/main.go && cd /tmp && go run main.go"]
