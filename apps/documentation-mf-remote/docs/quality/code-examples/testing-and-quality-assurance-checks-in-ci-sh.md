```sh
# Test the published CLI on Windows Node.js
npm exec -- nx run cli-delivery-e2e:e2e --dontSkipTestsForWindows=true --testNamePattern=PUB-02

# Test the site's server rendering
npm exec -- nx run landing-mf-host-e2e:e2e-ssr

# Audit the site with Lighthouse
npm exec -- nx run landing-mf-host-e2e:e2e-quality
```
