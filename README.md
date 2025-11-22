# CruiseCode

## Setup

Clone the repository

```bash
git clone https://AlaskaX@dev.azure.com/AlaskaX/CruiseCodeAngular/_git/CruiseCodeAngular

cd CruiseCodeAngular/cruise-code
```

Install dependencies

```bash
npm i
```

Run the app locally

```bash
npm run start
```

Setup Husky if it doesn't automatically setup your git hooks (this should trigger linting when you do a git commit and a build when you're pushing to git)

```bash
npm run prepare
```

## Project Structure Overview

The UI of the application is located in the `src/app/features` directory. It is divided into 4 subdirectories, a directory for each feature:

-   `public`: routes that don't require authentication (search, excursions, cart, and checkout)
-   `user`: routes that can be accessed by logged in users (view their bookings, payment information, and updating their profile)
-   `agent`: routes that can be accessed only by agent and admin users
-   `admin`: this is currently only for development purposes. We have an API helper page in there to test APIs when a user is logged in. Routes in this directory can only be accesed if the user has an "admin" role

### Other parts of the application

-   `shared`: contains shared components and pipes (services that are meant to be singleton are located inside `core`).
-   `core`: contains helper functions and singleton services such as `constants`, `guards`, `models`, `services`, `state`, and `utils`.

### Additional notes

Most services (especially the api related ones) are stateless. Application state are all managed either contextually in the component (if its local to the component) or in the `*.state.ts` files in the `src/core/states` directory.
