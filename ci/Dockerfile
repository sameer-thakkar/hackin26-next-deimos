FROM node:lts-alpine3.14 AS runner

LABEL maintainer="Tarik <tarik@headout.com>"

ARG APP_ENV
ENV PORT=3000
ENV APP_ENV=$APP_ENV
ENV PATH=/opt/app/node_modules/.bin:$PATH

WORKDIR /opt/app
EXPOSE $PORT

COPY . .

ENTRYPOINT ["npm"]
CMD ["run", "-s", "start"]
