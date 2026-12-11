FROM alpine

RUN apk add curl

COPY smoke-test.sh smoke-test.sh

USER nobody
CMD ["sh", "smoke-test.sh", "http://app:3000"]