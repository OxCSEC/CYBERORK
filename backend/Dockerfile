FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app

COPY pom.xml .
RUN mvn -q -DskipTests dependency:go-offline

COPY src ./src
RUN mvn -q -DskipTests package

FROM eclipse-temurin:17-jre-jammy
ARG APP_UID=1000
ARG APP_GID=1000
ARG DOCKER_SOCKET_GID=984

RUN groupadd --gid ${APP_GID} cyberork \
    && useradd --uid ${APP_UID} --gid ${APP_GID} --create-home --shell /usr/sbin/nologin cyberork \
    && groupadd --gid ${DOCKER_SOCKET_GID} dockerhost \
    && usermod --append --groups dockerhost cyberork

WORKDIR /app

COPY --from=build /app/target/security-orchestration-0.0.1-SNAPSHOT.jar /app/app.jar
RUN chown -R cyberork:cyberork /app

USER cyberork

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
