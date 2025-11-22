## Environment Setup

After requesting an API Key, you will get 2 sets of API Keys:

-   Test API Key: to use against the Test environment (you can use this as you develop your application, it will have similar data that you'd see in production).
    **As a note, these whitepage examples can only be tested with a Test API Key**.
-   Production API Key: to use against the Production environment

### API Setup

The docs is broken down into different API groups (e.g. `Products`, `Suppliers`, and `Bookings`). Each endpoint will need to be prefixed with one of the following base urls, depending on which environment you're targetting:

-   Test Environment: `https://connectdev.cruisecode.com/v2/`
-   Production Environment: `https://connect.cruisecode.com/v2/`
