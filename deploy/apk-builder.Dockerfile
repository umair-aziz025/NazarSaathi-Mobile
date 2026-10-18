# Android debug APK builder for cloud infrastructure such as Railway.
# This build can be resource-intensive. Deploy only on a workspace with enough
# build memory, disk quota, and acceptable billing/usage limits.
FROM node:22-bookworm AS android-build

ENV DEBIAN_FRONTEND=noninteractive \
    ANDROID_HOME=/opt/android-sdk \
    ANDROID_SDK_ROOT=/opt/android-sdk \
    JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64 \
    PATH=/opt/android-sdk/cmdline-tools/latest/bin:/opt/android-sdk/platform-tools:$PATH \
    CI=1 \
    EXPO_NO_TELEMETRY=1

RUN apt-get update && apt-get install -y --no-install-recommends \
    openjdk-17-jdk-headless ca-certificates curl wget unzip git python3 \
    && rm -rf /var/lib/apt/lists/*

# Google Android SDK command line tools. Update this pinned archive when Google
# retires it; no tooling or binaries are committed into the repository.
RUN mkdir -p /opt/android-sdk/cmdline-tools \
    && curl -fsSL --retry 3 \
      https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip \
      -o /tmp/android-cli.zip \
    && unzip -q /tmp/android-cli.zip -d /opt/android-sdk/cmdline-tools \
    && mv /opt/android-sdk/cmdline-tools/cmdline-tools /opt/android-sdk/cmdline-tools/latest \
    && rm /tmp/android-cli.zip

RUN yes | sdkmanager --sdk_root="$ANDROID_HOME" --licenses >/dev/null || true
RUN sdkmanager --sdk_root="$ANDROID_HOME" \
      'platform-tools' 'platforms;android-36' 'build-tools;36.0.0'

WORKDIR /workspace
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

RUN npm run typecheck && npm run test:unit
RUN npx expo prebuild --platform android --non-interactive

# Gradle downloads native dependencies from Google/Maven during image build.
RUN cd android && chmod +x ./gradlew && \
    ./gradlew :app:assembleDebug --no-daemon --stacktrace

FROM node:22-bookworm-slim AS artifact-server
WORKDIR /app
COPY --from=android-build /workspace/android/app/build/outputs/apk/debug/app-debug.apk /app/NazarSaathi-debug.apk
COPY deploy/apk-server.mjs /app/server.mjs
ENV PORT=8080
EXPOSE 8080
CMD ["node","/app/server.mjs"]
