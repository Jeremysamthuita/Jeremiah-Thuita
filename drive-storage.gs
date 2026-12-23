const PORTFOLIO_FILE_PROPERTY = 'PORTFOLIO_DATA_FILE_ID';
const PORTFOLIO_TOKEN_PROPERTY = 'PORTFOLIO_WRITE_TOKEN';
const PORTFOLIO_FILE_NAME = 'Jeremiah Portfolio Data.json';
const MAX_PAYLOAD_LENGTH = 9000000;

function setupPortfolioStorage() {
  const properties = PropertiesService.getScriptProperties();
  let fileId = properties.getProperty(PORTFOLIO_FILE_PROPERTY);
  let writeToken = properties.getProperty(PORTFOLIO_TOKEN_PROPERTY);

  if (!fileId) {
    const file = DriveApp.createFile(PORTFOLIO_FILE_NAME, '{"version":1,"data":null}', MimeType.PLAIN_TEXT);
    fileId = file.getId();
    properties.setProperty(PORTFOLIO_FILE_PROPERTY, fileId);
  }
  if (!writeToken) {
    writeToken = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
    properties.setProperty(PORTFOLIO_TOKEN_PROPERTY, writeToken);
  }

  Logger.log('Web app URL: deploy this project as a web app, then add its /exec URL to index.html.');
  Logger.log('Owner write token (keep private): ' + writeToken);
  Logger.log('Portfolio data file: ' + DriveApp.getFileById(fileId).getName());
}

function doGet(e) {
  try {
    const properties = PropertiesService.getScriptProperties();
    const fileId = properties.getProperty(PORTFOLIO_FILE_PROPERTY);
    if (!fileId) throw new Error('Run setupPortfolioStorage first.');

    const stored = JSON.parse(DriveApp.getFileById(fileId).getBlob().getDataAsString());
    const response = { ok: true, hasData: !!stored.data, data: stored.data || null };
    return readResponse_(e, response);
  } catch (error) {
    console.error(error);
    return readResponse_(e, { ok: false, error: 'Unable to load shared portfolio data.' });
  }
}

function doPost(e) {
  const requestId = String((e && e.parameter && e.parameter.requestId) || '');
  try {
    const properties = PropertiesService.getScriptProperties();
    const expectedToken = properties.getProperty(PORTFOLIO_TOKEN_PROPERTY);
    if (!expectedToken || !e || !e.parameter || e.parameter.token !== expectedToken) {
      throw new Error('Unauthorized write request.');
    }

    const payload = String(e.parameter.payload || '');
    if (!payload || payload.length > MAX_PAYLOAD_LENGTH) throw new Error('Invalid portfolio payload size.');
    const data = JSON.parse(payload);
    if (!data || !data.profile || !Array.isArray(data.projects) ||
        !Array.isArray(data.experience) || !Array.isArray(data.education)) {
      throw new Error('Invalid portfolio data.');
    }

    const fileId = properties.getProperty(PORTFOLIO_FILE_PROPERTY);
    if (!fileId) throw new Error('Run setupPortfolioStorage first.');
    DriveApp.getFileById(fileId).setContent(JSON.stringify({ version: 1, data: data }));
    return frameResponse_(requestId, { ok: true });
  } catch (error) {
    console.error(error);
    return frameResponse_(requestId, { ok: false, error: 'Unable to save shared portfolio data. Check the endpoint and owner token.' });
  }
}

function readResponse_(e, response) {
  const callback = String((e && e.parameter && e.parameter.callback) || '');
  if (callback && /^[A-Za-z_$][\w.$]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + JSON.stringify(response) + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

function frameResponse_(requestId, response) {
  const message = JSON.stringify(Object.assign({ type: 'portfolio-drive-save', requestId: requestId }, response))
    .replace(/</g, '\\u003c');
  return HtmlService.createHtmlOutput(
    '<!doctype html><html><body><script>window.top.postMessage(' + message + ', "*");</script></body></html>'
  ).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
