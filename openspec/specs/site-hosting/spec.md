# site-hosting Specification

## Purpose

Gets the calculator to growers reliably: one address, links that keep working, usable in a grow room without
signal, and published automatically.

## Requirements

### Requirement: Calculator at the homepage
The calculator SHALL be the site's homepage.

#### Scenario: Visiting the site
- **WHEN** someone opens puppygirlgrowspot.neocities.org
- **THEN** the calculator is shown, with no landing page in between

### Requirement: Old link keeps working
`AutoFlower_Flora_Purpinator_Schedule.html` SHALL send visitors to the homepage, with a plain link if
redirects are blocked.

#### Scenario: Old bookmark
- **WHEN** someone opens the old schedule address
- **THEN** they land on the calculator

### Requirement: Works offline and installs
After one visit, the calculator SHALL work offline, including its data and charts. The site SHALL have a web app
manifest and icons so it can be added to a phone's home screen.

#### Scenario: No signal in the grow room
- **WHEN** a returning visitor opens the site with no connection
- **THEN** the calculator works with their saved settings

### Requirement: No third-party requests
The page SHALL make no requests to other sites: no CDNs, web fonts from elsewhere, or analytics.

#### Scenario: Network log
- **WHEN** the page loads
- **THEN** every request goes to the site's own address

### Requirement: Discoverable and shareable
The site SHALL have a title, description, canonical URL, link-preview tags and image, a favicon, a themed 404
page linking home, `robots.txt` and `sitemap.xml`.

#### Scenario: Shared link
- **WHEN** the homepage link is pasted into a chat app
- **THEN** the preview shows the site's name, description and image

### Requirement: Deploys from GitHub
Every push to `main` SHALL run the tests and, if they pass, publish `site/` to Neocities without deleting files
that exist only on Neocities. Without the `NEOCITIES_API_TOKEN` secret, the deploy SHALL be skipped with a
notice, not fail.

#### Scenario: Merged pull request
- **WHEN** a pull request is merged into `main` and the secret is set
- **THEN** the live site matches `site/` a few minutes later
