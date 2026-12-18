```sh
# Run the workflow's Nx targets for the projects your branch affects
npx nx affected --targets=build,lint,test,e2e --base=origin/master
```
