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
  if (e && e.parameter && e.parameter.action === 'github') {
    try {
      const username = String(e.parameter.username || '');
      return readResponse_(e, getGitHubLiveData_(username));
    } catch (error) {
      console.error(error);
      return readResponse_(e, { ok: false, error: error.message || 'Unable to load GitHub data.' });
    }
  }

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

function getGitHubLiveData_(username) {
  const cleanUsername = String(username || '').trim().replace(/^@/, '');
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(cleanUsername)) {
    throw new Error('Enter a valid GitHub username.');
  }

  const cache = CacheService.getScriptCache();
  const cacheKey = 'github_live_v1_' + cleanUsername.toLowerCase();
  const cached = cache.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const cachedAfterLock = cache.get(cacheKey);
    if (cachedAfterLock) return JSON.parse(cachedAfterLock);

    const options = {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'JeremiahPortfolio',
        'X-GitHub-Api-Version': '2022-11-28'
      },
      muteHttpExceptions: true
    };
    const encodedUsername = encodeURIComponent(cleanUsername);
    const userResponse = UrlFetchApp.fetch('https://api.github.com/users/' + encodedUsername, options);
    const reposResponse = UrlFetchApp.fetch('https://api.github.com/users/' + encodedUsername + '/repos?sort=updated&per_page=100', options);
    const userStatus = userResponse.getResponseCode();
    const reposStatus = reposResponse.getResponseCode();

    if (userStatus !== 200) throw githubApiError_('Profile', userResponse);
    if (reposStatus !== 200) throw githubApiError_('Repository', reposResponse);

    const user = JSON.parse(userResponse.getContentText());
    const repos = JSON.parse(reposResponse.getContentText());
    if (!Array.isArray(repos)) throw new Error('GitHub returned an invalid repository list.');

    const result = {
      ok: true,
      user: {
        login: user.login,
        public_repos: user.public_repos,
        followers: user.followers,
        following: user.following
      },
      repos: repos.map(function (repo) {
        return {
          name: repo.name,
          full_name: repo.full_name,
          description: String(repo.description || '').slice(0, 120),
          language: repo.language,
          html_url: repo.html_url,
          homepage: repo.homepage,
          has_pages: repo.has_pages,
          owner: { login: repo.owner && repo.owner.login },
          stargazers_count: repo.stargazers_count,
          forks_count: repo.forks_count,
          updated_at: repo.updated_at,
          pushed_at: repo.pushed_at
        };
      })
    };
    const serializedResult = JSON.stringify(result);
    if (serializedResult.length <= 95000) {
      try {
        cache.put(cacheKey, serializedResult, 600);
      } catch (cacheError) {
        console.warn('GitHub data was fetched but could not be cached: ' + cacheError.message);
      }
    } else {
      console.warn('GitHub data exceeded the cache item limit and was not cached.');
    }
    return result;
  } finally {
    lock.releaseLock();
  }
}

function githubApiError_(resource, response) {
  const status = response.getResponseCode();
  const headers = response.getAllHeaders();
  const remaining = headers['X-RateLimit-Remaining'] || headers['x-ratelimit-remaining'];
  const rateLimitNote = status === 403 && String(remaining) === '0' ? ' (GitHub public API rate limit is exhausted)' : '';
  return new Error(resource + ' request returned HTTP ' + status + rateLimitNote + '.');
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
