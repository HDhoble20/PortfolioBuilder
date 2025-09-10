const msal = require('@azure/msal-node');
const fetch = require('node-fetch');
const dotenv = require('dotenv');
dotenv.config({ path: 'Config/.env' });

const clientID = process.env.MICROSOFT_GRAPH_CLIENT_ID;
const tenantID = process.env.MICROSOFT_GRAPH_TENANT_ID;
const clientSecret = process.env.MICROSOFT_GRAPH_CLIENT_SECRET;

const config = {
  auth: {
    clientId: clientID,
    authority: "https://login.microsoftonline.com/" + tenantID,
    clientSecret: clientSecret,
    redirectUri: `${process.env.FRONTENDURL}/main`,
  },
  system: {
    loggerOptions: {
      loggerCallback(loglevel, message) {
        // Optionally handle logging
      },
      piiLoggingEnabled: false,
      logLevel: msal.LogLevel.Verbose,
    },
  },
};

const pca = new msal.PublicClientApplication(config);

const login = async (req, res) => {
  const authCodeUrlParameters = {
    scopes: ['user.read'],
    redirectUri: `${process.env.FRONTENDURL}/main`,
  };

  try {
    const authUrl = await pca.getAuthCodeUrl(authCodeUrlParameters);
    res.redirect(authUrl);
  } catch (err) {
    console.error('Error generating auth URL:', err);
    res.status(500).send('Authentication error');
  }
};

const getToken = async (req, res) => {
  const url = `https://login.microsoftonline.com/${tenantID}/oauth2/token`;
  const formData = new URLSearchParams();

  formData.append('client_id', clientID);
  formData.append('client_secret', clientSecret);
  formData.append('scope', "openid profile email");
  formData.append('redirect_uri', `${process.env.FRONTENDURL}/main`);
  formData.append('grant_type', 'authorization_code');
  formData.append('code', req.headers.code);
  formData.append('resource', "https://graph.microsoft.com");

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (response.ok) {
      const data = await response.json();
      const accessToken = data.access_token;

      const response2 = await fetch('https://graph.microsoft.com/v1.0/me', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (response2.ok) {
        const userInfo = await response2.json();
        res.status(200).json({ studInformation: userInfo });
      } else {
        const errorText = await response2.text();
        console.error("Graph API error:", errorText);
        res.status(500).send("Graph API error");
      }
    } else {
      const errorText = await response.text();
      console.error("Token request failed:", errorText);
      res.status(500).send("Failed to retrieve access token");
    }
  } catch (err) {
    console.error("Token processing failed:", err);
    res.status(500).send("Token exchange failed");
  }
};

// Export in CommonJS style
module.exports = {
  login,
  getToken
};
