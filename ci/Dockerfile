FROM ubuntu:16.04

MAINTAINER Tarik "tarik@headout.com"

ARG APP_ENV
ENV NEXT_PUBLIC_NODE_ENV=$APP_ENV

RUN apt-get update && apt-get install -y curl

RUN curl -sL https://deb.nodesource.com/setup_12.x | bash

RUN apt-get install -y nodejs

ADD ./ /next-deimos/

EXPOSE 3000

WORKDIR /next-deimos

ENTRYPOINT ["/usr/bin/npm"]
CMD ["run", "-s", "start"]
