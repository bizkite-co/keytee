#!/usr/bin/env bash
ADB := $(HOME)/android_sdk/platform-tools/adb
GRADLEW := cd android && ./gradlew
APK_PATH := android/app/build/outputs/apk/debug/app-debug.apk

.PHONY: help
help: ## Display this help screen
	@echo "Available commands:"
	@awk 'BEGIN {FS = ":.*?## "}; /^[a-zA-Z_-]+:.*?## / {printf "  \033[32m%-20s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

# ==============================================================================
# Connectivity
# ==============================================================================

pair-wireless: ## Pair device via Wi-Fi. Prompts for inputs.
	@bash -c 'read -p "Enter Phone IP: " ip; \
	read -p "Enter Pairing Port: " port; \
	read -p "Enter Pairing Code: " code; \
	$(ADB) pair $$ip:$$port $$code'

connect-wireless: ## Connect via Wi-Fi. Prompts for inputs.
	@bash -c 'read -p "Enter Phone IP: " ip; \
	read -p "Enter Connect Port: " port; \
	$(ADB) connect $$ip:$$port'

check-devices: ## List connected ADB devices
	$(ADB) devices

reverse: ## Reverse port 8081 for Metro Bundler (Fixes "Could not connect to server")
	$(ADB) reverse tcp:8081 tcp:8081

# ==============================================================================
# Build & Deploy
# ==============================================================================

build: ## Assemble the Debug APK
	$(GRADLEW) assembleDebug

install: ## Install the Debug APK to the connected device
	$(ADB) install -r $(APK_PATH)

deploy: build install ## Build and then Install

# ==============================================================================
# Runtime
# ==============================================================================

start: reverse ## Reverse ports and start the Metro Bundler
	npm start

reload: ## Send "Reload" menu key event (Shake gesture equivalent)
	$(ADB) shell input keyevent 82

# ==============================================================================
# Debugging
# ==============================================================================

logs: ## Tail the internal key event log file
	$(ADB) exec-out run-as com.key_tee cat files/key_events.csv

pull-logs: ## Save logs to local file.
	$(ADB) exec-out run-as com.key_tee cat files/key_events.csv > local_key_events.csv
	@echo "Logs saved to local_key_events.csv"
