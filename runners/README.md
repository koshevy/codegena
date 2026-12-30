# Codegena runners

Both runner images use Node 26.14.0 and its bundled npm from the [shared Dockerfile](pull-request/Dockerfile).
The GitHub image adds the official Actions runner to the local act image.

## 🧪 Test workflows with act

From the repository root:

```bash
docker compose -f runners/docker-compose.yml build pull-request-act
```

Use the [gh-act guide](../.agents/skills/gh-act/SKILL.md) to start a fresh local
registry and run the workflow with `--bind=false --rm`. The repository's
[act configuration](../.actrc) selects the image built above.

To use Verdaccio on its own:

```bash
docker compose -p codegena-act-registry -f runners/docker-compose.yml \
  up --detach --wait verdaccio
```

The registry UI is at [localhost:4873](http://127.0.0.1:4873/).

## 🏃 Start the GitHub runner

If the Docker socket belongs to a group other than GID 0, set
`DOCKER_SOCKET_GID` to that group ID before starting or recreating the runner.

From the repository root, using the Docker context where the runner was registered:

```bash
docker compose -f runners/docker-compose.yml up -d pull-request-runner
```

On macOS, keep `caffeinate -i` running in a terminal while the runner accepts
jobs. Idle sleep interrupts the runner connection and artifact uploads.

After the locked Playwright version changes, rebuild both images and recreate
the GitHub runner so the Chromium system dependencies match.

The Compose volume keeps the registration across restarts. Check the runner in
[GitHub Settings → Actions → Runners](https://github.com/koshevy/codegena/settings/actions/runners).

To stop it:

```bash
docker compose -f runners/docker-compose.yml stop pull-request-runner
```

### iPhone Safari on the Mac runner

Mobilewright selects the iPhone 17 simulator and verifies the installed agent.
A per-user LaunchAgent on the Mac boots the simulator, selects light mode and
runs the HTTP bridge on `127.0.0.1:12000`. Keep that user logged in and Docker
Desktop running. Local and CI runs share the bridge, so run one Safari suite at a time
and leave the bridge running after tests. Keep only the configured iPhone 17
simulator online and disconnect personal devices first.

#### Prepare the simulator once

Install Xcode and an iPhone 17 simulator. From the repository root on the Mac,
run these commands in the same terminal after installing project dependencies.

```bash
device_id="$(xcrun simctl list devices available --json | jq -er '
  [.devices[][] | select(.name == "iPhone 17")]
  | (map(select(.state == "Booted"))[0] // .[0]).udid // error("Install an iPhone 17 simulator in Xcode")
')" &&
  xcrun simctl bootstatus "$device_id" -b &&
  defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool NO &&
  xcrun simctl spawn "$device_id" defaults write com.apple.keyboard.preferences AutomaticMinimizationEnabled -bool NO &&
  npm exec -- mobilecli agent install --device "$device_id"
```

#### Install the LaunchAgent

Stop any manually started MobileCLI server before installing the agent so
port 12000 is free. Copy the workspace's MobileCLI binary outside the checkout
so `npm ci` cannot remove it. On Intel Macs, replace `arm64` with `amd64`.

```bash
(
  set -eo pipefail
  umask 077
  label=dev.codegena.mobilecli
  plist="$HOME/Library/LaunchAgents/$label.plist"
  support="$HOME/Library/Application Support/Codegena"
  binary=mobilecli-darwin-arm64
  test -n "$device_id"
  mkdir -p "$support" "$HOME/Library/LaunchAgents"
  install -m 700 "node_modules/@mobilenext/$binary/$binary" "$support/mobilecli"

  start='/usr/bin/xcrun simctl bootstatus "$1" -b
/usr/bin/xcrun simctl spawn "$1" defaults write com.apple.keyboard.preferences AutomaticMinimizationEnabled -bool NO
/usr/bin/xcrun simctl ui "$1" appearance light
exec "$2" server start --listen 127.0.0.1:12000'

  jq -n --arg label "$label" --arg start "$start" \
    --arg device "$device_id" --arg binary "$support/mobilecli" '{
      Label: $label,
      ProgramArguments: ["/bin/sh", "-ec", $start, $label, $device, $binary],
      KeepAlive: true,
      ThrottleInterval: 15,
      LimitLoadToSessionType: "Aqua"
    }' | plutil -convert xml1 -o "$plist" -
  launchctl bootstrap "gui/$(id -u)" "$plist"
)
```

Check the service with `launchctl print "gui/$(id -u)/dev.codegena.mobilecli"`.
Verify the connection with the
[Safari tests](../apps/landing-mf-host-e2e/TESTCASES.md#iphone-safari).

If the simulator shuts down or its appearance changes, wait for the runner to
be idle and run `launchctl kickstart -k "gui/$(id -u)/dev.codegena.mobilecli"`.
If you replace the simulator or upgrade MobileCLI, unload the agent with
`launchctl bootout "gui/$(id -u)/dev.codegena.mobilecli"` and repeat the setup.

The test container connects to `host.docker.internal:12000`. Safari opens the
landing server on the Mac's loopback port. The workflow collects screenshots,
native recordings and the HTML report before removing the test stack.

### Upgrade an existing runner from the root-based image

Run this once to keep the existing registration and make its volume writable
by the new runner user:

```bash
compose=(docker compose -f runners/docker-compose.yml)
"${compose[@]}" build pull-request-runner &&
  "${compose[@]}" stop pull-request-runner &&
  "${compose[@]}" run --rm --no-deps --user root pull-request-runner \
    chown -R runner:runner /opt/actions-runner &&
  "${compose[@]}" up -d pull-request-runner
```

### Register on a new Docker host

Use a dedicated Docker host for this public repository. Jobs have access to
that host's Docker socket. See [GitHub's runner security guidance](https://docs.github.com/en/actions/reference/security/secure-use#hardening-for-self-hosted-runners).

Build the image and authenticate `gh` with repository administration access.
A fine-grained token needs **Administration: write** for `koshevy/codegena`.
[GitHub registration token API](https://docs.github.com/en/rest/actions/self-hosted-runners#create-a-registration-token-for-a-repository)

```bash
docker compose -f runners/docker-compose.yml build pull-request-runner
gh api --method POST repos/koshevy/codegena/actions/runners/registration-token --jq .token \
  | docker compose -f runners/docker-compose.yml run --rm --no-deps -T \
      pull-request-runner bash -ec '
        IFS= read -r token
        exec ./config.sh --unattended --url "$RUNNER_REPOSITORY_URL" \
          --name "$RUNNER_NAME" --token "$token"
      '
```

Once registration succeeds, run the start command above.
