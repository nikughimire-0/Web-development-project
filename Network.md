# Network Analysis – Girls Emergency & Safety

## 1. Introduction
This document explains the network communication used by the Girls Emergency & Safety website.

## 2. HTTP Request and Response
The website uses HTTP requests to load resources from the web server.

- Request method: GET
- Resource: `data.json`
- Purpose: Retrieve community safety experience records.
- Response: JSON data returned by the server.

## 3. Fetch API
JavaScript uses the Fetch API to retrieve data from `data.json`.

```javascript
const response = await fetch("data.json");
const data = await response.json();
```

The retrieved data is processed and displayed on the website.

## 4. JSON Data
The `data.json` file stores community safety records, including:
- ID
- Age group
- Area
- Safety concern
- Location type
- Frequency

## 5. Browser and Server Communication
When a visitor opens the website:
1. The browser requests the website files.
2. The server responds with HTML, CSS and JavaScript.
3. JavaScript requests `data.json`.
4. The server returns the JSON response.
5. The website processes and displays the records.

## 6. Geolocation
The website uses the browser Geolocation API to request the visitor's location after permission is granted.

Location access depends on browser permission and a secure connection such as HTTPS.

## 7. Local Storage
LocalStorage is used to save trusted contacts and community reports in the visitor's browser.

This information is stored locally and is not automatically shared with other visitors.

## 8. Limitations
- The website is a frontend prototype.
- Community reports are not verified automatically.
- LocalStorage data is limited to the visitor's browser.
- The prototype does not automatically notify police or emergency responders.

## 9. Evidence
Add screenshots showing:

1. The website open in the browser.
2. Chrome Developer Tools → Network tab.
3. The `data.json` request and its response.
4. The HTTP status code and request method.

## 10. Conclusion
Network communication allows the website to retrieve JSON data and display dynamic information. Fetch API, HTTP requests, Geolocation and LocalStorage demonstrate important web technologies used in this project.
