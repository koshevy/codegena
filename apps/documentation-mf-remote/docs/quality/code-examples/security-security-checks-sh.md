```sh
# Audit npm dependencies
npm audit

# Scan with the Codegena Semgrep rules
semgrep scan --config=packages/infr-nx/semgrep --error --disable-nosem --max-target-bytes=0
```
