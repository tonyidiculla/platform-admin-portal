const { chromium } = require('playwright');

async function debugSession() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  // Capture console logs
  page.on('console', msg => {
    console.log(`PAGE LOG: ${msg.text()}`);
  });
  
  // Capture page errors
  page.on('pageerror', error => {
    console.log(`PAGE ERROR: ${error.message}`);
  });
  
  try {
    console.log('Loading page with tokens...');
    await page.goto('http://localhost:4000/?access_token=eyJhbGciOiJIUzI1NiIsImtpZCI6IlpPVkYraE9PY3QzRXd5YUgiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3huZXRqc2lma2h0YmJwYWR3bHh5LnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiI4OWFmNjA5MS1hNGE5LTQxYmMtYWI4My1hOTE4NGRhOWJiZTQiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzYwNjczNjI3LCJpYXQiOjE3NjA2NzAwMjcsImVtYWlsIjoidG9ueUBmdXNpb25kdW90ZWNoLmNvbSIsInBob25lIjoiIiwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiZW1haWwiLCJwcm92aWRlcnMiOlsiZW1haWwiXX0sInVzZXJfbWV0YWRhdGEiOnsiYXZhdGFyX3VybCI6Imh0dHBzOi8veG5ldGpzaWZraHRiYnBhZHdseHkuc3VwYWJhc2UuY28vc3RvcmFnZS92MS9vYmplY3QvcHVibGljL3Byb2ZpbGUtaWNvbnMvODlhZjYwOTEtYTRhOS00MWJjLWFiODMtYTkxODRkYTliYmU0LzE3NTk5NDgxMzIxNTcuanBnIiwiZW1haWxfdmVyaWZpZWQiOnRydWV9LCJyb2xlIjoiYXV0aGVudGljYXRlZCIsImFhbCI6ImFhbDEiLCJhbXIiOlt7Im1ldGhvZCI6InBhc3N3b3JkIiwidGltZXN0YW1wIjoxNzYwNjcwMDI3fV0sInNlc3Npb25faWQiOiI3NDQwNWVjYy1hMmU3LTQ5YTQtYTY5My04NTlhMjZiYWIxOWIiLCJpc19hbm9ueW1vdXMiOmZhbHNlfQ.upeISxDewNeeNq-cj1SQtQNQ0sLwN3mmjQ09BGUMKUk&refresh_token=jmz3iipuvfzi', { 
      waitUntil: 'networkidle' 
    });
    
    // Wait a bit for client-side code to execute
    await page.waitForTimeout(5000);
    
    console.log('Page loaded, checking for user data...');
    
    // Try to get some information from the page
    const title = await page.title();
    console.log(`Page title: ${title}`);
    
    // Check if there's any user information in the DOM
    const userInfo = await page.evaluate(() => {
      const elements = document.querySelectorAll('*');
      for (let el of elements) {
        if (el.textContent && el.textContent.includes('Guest')) {
          return 'Found Guest text';
        }
        if (el.textContent && el.textContent.includes('tony@')) {
          return 'Found user email';
        }
      }
      return 'No user info found';
    });
    
    console.log(`User info check: ${userInfo}`);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await browser.close();
  }
}

debugSession();
