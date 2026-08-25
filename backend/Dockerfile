FROM eclipse-temurin:23-jdk AS build

RUN apt-get update \
    && apt-get install -y --no-install-recommends maven \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY pom.xml ./
RUN mvn -B -DskipTests dependency:go-offline

COPY src ./src/
RUN mvn -B -DskipTests clean package

FROM eclipse-temurin:23-jre

WORKDIR /app

RUN useradd --create-home --shell /usr/sbin/nologin appuser

COPY --from=build --chown=appuser:appuser /app/target/MpFitness-*.jar /app/MpFitness.jar

USER appuser

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/MpFitness.jar"]
