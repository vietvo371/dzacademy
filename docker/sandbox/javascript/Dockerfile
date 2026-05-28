FROM node:22-alpine

RUN addgroup -S sandbox && adduser -S sandbox -G sandbox

WORKDIR /app
RUN chown sandbox:sandbox /app

USER sandbox

CMD ["sh", "-c", "echo $CODE | base64 -d > /tmp/code.js && node /tmp/code.js"]
