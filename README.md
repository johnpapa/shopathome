# Shop at Home

[![AI Ready](https://img.shields.io/badge/AI--Ready-yes-brightgreen?style=flat)](https://github.com/johnpapa/ai-ready)

Shop at Home allows customers to securely add, edit, view, and remove items such as food and household needs from their list.

This repository contains apps that can be used as a starting point for some MS Learn Modules. Because everyone has their own preference for JavaScript frameworks, you can choose which one best suits your needs.

- The frontend is built using 4 JavaScript frameworks (**Angular 22**, **React 19**, **Svelte 5**, **Vue 3.5**) and can be deployed to **Azure Static Web Apps**
- The sample contains 2 APIs you can choose from: **Azure Functions** (v4 programming model) and a **Fastify 5** server that can be deployed to **Azure Container Apps**

## Live demos

Try all four at **[johnpapa.github.io/shopathome](https://johnpapa.github.io/shopathome/)**: [Angular](https://johnpapa.github.io/shopathome/angular/), [React](https://johnpapa.github.io/shopathome/react/), [Svelte](https://johnpapa.github.io/shopathome/svelte/) and [Vue](https://johnpapa.github.io/shopathome/vue/).

To compare them, open [all four together](https://johnpapa.github.io/shopathome/all/). They share one list, so a change in one app shows in the others.

The demos run on GitHub Pages with sample data in your browser. There is no API or sign-in, and your list resets when you close the tab.

## Run Shop at Home locally

You need [Node.js](https://nodejs.org/) 22.22.3 or later and Git. You don't need Azure.

```bash
git clone https://github.com/johnpapa/shopathome
cd shopathome
npm run install:all
cd svelte-app && npm run start-svelte-fastify
```

That starts one app with the Fastify API. Each app has its own command:

| Folder          | Command                         | Open                    |
| --------------- | ------------------------------- | ----------------------- |
| **angular-app** | `npm run start-angular-fastify` | <http://localhost:4200> |
| **react-app**   | `npm run start-react-fastify`   | <http://localhost:3000> |
| **svelte-app**  | `npm run start-svelte-fastify`  | <http://localhost:5001> |
| **vue-app**     | `npm run start-vue-fastify`     | <http://localhost:8080> |

These commands set the API's port in a way that needs macOS, Linux or WSL. The list resets when the API restarts, and the login links only work on Azure or through the SWA CLI.

### Test all four apps

```bash
npx playwright install chromium
npm run test:e2e
```

This starts the API and all four apps, then runs the same browser tests against each one.

### Build the live demo site

```bash
npm run build:pages
npm run start:pages
```

Then open <http://localhost:6060/shopathome/>. `npm run test:pages` runs the browser tests against it. Every push to `main` publishes the site.

### Run with the Azure tools

To run with Azure Functions or the login links, you also need:

- [Visual Studio Code](https://code.visualstudio.com/?WT.mc_id=academic-0000-jopapa) installed
- The [SWA CLI](https://www.npmjs.com/package/@azure/static-web-apps-cli) installed
- The [Static Web Apps extension](https://marketplace.visualstudio.com/items?itemName=ms-azuretools.vscode-azurestaticwebapps&WT.mc_id=shopathome-github-jopapa&WT.mc_id=academic-0000-jopapa) installed
- The [Azure Functions Core Tools](https://docs.microsoft.com/azure/azure-functions/functions-run-local?WT.mc_id=academic-0000-jopapa) installed

See instructions to install, setup and run the application locally in the **README.md** file located at the root of the respective folders.

| Folder                 | Description              |
| ---------------------- | ------------------------ |
| **angular-app**        | Angular 22 app           |
| **react-app**          | React 19 app             |
| **svelte-app**         | Svelte 5 app             |
| **vue-app**            | Vue 3.5 app              |
| **api**                | Azure Functions API (v4) |
| **fastify-api-server** | Fastify 5 API            |

## Deploy to Azure using Azure Static Web Apps (Azure Functions API)
[![Deploy to Azure button](https://aka.ms/deploytoazurebutton)](https://portal.azure.com/?feature.customportal=false&WT.mc_id=academic-0000-jopapa#create/Microsoft.StaticApp)

1. Once you are signed in on Azure through the link above, select a subscription and resource group then:
    - Static Web App details: Provide a name and select a hosting plan
    - GitHub Login: Set your deployment source as GitHub then log in and fill in the required fields on the form:
        - *Organization* – Choose your organization.
        - *Repository* – Select the shop at home repository. 
        - *Branch* - Select a branch (main) 
        - *Build Presets* - Azure Static Web Apps uses a detection algorithm to detect the framework used and defaults to Svelte. (You can change to use your framework of choice and issue the App location, Api location - ./api and output location)
    - Deployment: Click 'Review + Create', then 'Create'
    - Post-Deployment: After deployment is complete, click on 'Go to Deployment' then 'View app in browser'.

Once your GitHub Action is executed successfully, refresh the live page to view your application.
## Deploy to Azure using App Spaces (Fastify API)

[![Deploy to Azure button](https://aka.ms/deploytoazurebutton)](https://portal.azure.com/#view/Microsoft_Azure_PaasServerless/StarshotHome.ReactView)

1. Once you are signed in on Azure through the link above,
    - *For New Users:* Clicking the button above will take you to the App Space template gallery. Select a shopping app solution template based on your preferred framework.
    - *For Existing Users:* Clicking the button above will direct you to a page displaying your existing app spaces and a ‘Create App Space’ button. Click ‘Create App Space’ to access the template gallery and choose a shopping app solution template.


    - GitHub Login: Log in to your GitHub account and fill in your organization and other required fields on the form:
        - *GitHub account* – Connect to your GitHub Account.
        - *Organization* – Choose your organization.
        - *New Repository* – This will be automatically populated with a fork that's created on your account.
        - *App Space name* – Give your App Space a name (or use the default).
        - *Subscription* – Choose your subscription.
        - *Region* – Choose an Azure region.

    - Deployment: Click ‘Deploy’ to view the deployment progress.
    - Post-Deployment: After deployment is complete, you will be redirected to your app space for management.


     Since your frontend is already linked to the backend, to view your API, authentiate on the App through GitHub or Entra ID and the call will be securely proxied via */api/* path. Ie. Use the route */api/products* to see product data

## Learn how

Learn how to [Publish an Angular, React, Svelte, or Vue JavaScript app and API with Azure Static Web Apps](https://docs.microsoft.com/learn/modules/publish-app-service-static-web-app-api/?WT.mc_id=academic-0000-jopapa)

<!-- ADD ONCE MODULE IS LIVE -->
<!-- - Learn how to [Simplify deployment and management of web apps with App Spaces](https://aka.ms/AppSpaces/module) -->

## Problems or Suggestions

[Open an issue here](https://github.com/johnpapa/shopathome/issues)

## Learn More
- Learn how to [set up local development for Azure Static Web Apps using SWA CLI](https://docs.microsoft.com/en-gb/azure/static-web-apps/local-development?WT.mc_id=academic-0000-jopapa)
  - Learn more about [SWA CLI](https://github.com/Azure/static-web-apps-cli#readme?WT.mc_id=academic-0000-jopapa)
- [Learn about Azure Static Web App](https://learn.microsoft.com/en-us/azure/static-web-apps/overview)
- [Authenticate and authorize Static Web Apps](https://docs.microsoft.com/azure/static-web-apps/authentication-authorization?WT.mc_id=academic-0000-jopapa)
- [Add an API to Azure Static Web Apps](https://docs.microsoft.com/azure/static-web-apps/add-api?WT.mc_id=academic-0000-jopapa)
- [API support in Azure Static Web Apps](https://docs.microsoft.com/azure/static-web-apps/apis?WT.mc_id=academic-0000-jopapa)
- [Routes](https://docs.microsoft.com/azure/static-web-apps/routes?WT.mc_id=academic-0000-jopapa)
- [Review pre-production environments](https://docs.microsoft.com/azure/static-web-apps/review-publish-pull-requests?WT.mc_id=academic-0000-jopapa)

- [Learn about App Spaces](https://learn.microsoft.com/en-us/azure/app-spaces/overview) 
- [Learn more about Azure Container Apps](https://learn.microsoft.com/en-us/azure/container-apps/overview) 
- [Azure Free Trial](https://azure.microsoft.com/free/?WT.mc_id=academic-0000-jopapa)

## Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Quick Start for Contributors

1. Fork and clone the repo
2. Install dependencies for the app you want to work on:
   ```bash
   cd <app-folder> && npm install
   ```
3. Build the app:
   ```bash
   cd angular-app && npx ng build
   cd react-app && npm run build      # Vite
   cd svelte-app && npm run build     # Vite
   cd vue-app && npm run build
   ```
4. Submit a pull request

For the full contributor and AI agent guide, see [AGENTS.md](AGENTS.md).
