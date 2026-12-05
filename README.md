This is our data privacy university project. It is a copy of OWASP Juice Shop, a web shop that is built with security holes on purpose so people can learn to find and fix them. The original, untouched project is on the master branch. This branch (patched-fixes) has our fixes.

What we did

We picked three security problems in the shop. For each one we first proved it was real on the original shop, then changed the source code to close it, then ran the same attack again to prove it no longer works. We used an AI assistant to help us understand the code and suggest the fixes, and we checked every change ourselves.

The three fixes

1. Forged Review. In the original shop, when you post a review the server believes whatever author name you send, so you can post a review as someone else. We changed the server so the author always comes from the account you are logged in with, you must be logged in to post, and you can only edit your own reviews. Files changed: routes/createProductReviews.ts and routes/updateProductReviews.ts.

2. NoSQL Manipulation. In the original shop, the review update takes an id from the request and puts it straight into the database query. If you send a special query word instead of a normal id, one request matches every review and rewrites all of them (30 reviews changed in our test). We changed it so the id must be plain text, anything else is refused with an error, and one request can only touch one review that belongs to the person asking. File changed: routes/updateProductReviews.ts.

3. Reset Password (Bjoern's account). In the original shop, the password reset answers a security question that can be guessed from public information, the limit on tries was easy to get around and high (100 tries), and the reply sent back the whole user record including the password hash. We made the try limit based on the real connection address and lowered it to 10 tries per 5 minutes, we made the reply send back only the id and email, and we refuse answers that are not plain text. Files changed: routes/resetPassword.ts and server.ts. This one reduces the damage but does not remove the root problem, because a correct guess of the security answer is still accepted. The proper fix is to remove security questions and send a one time reset link by email.

How we tested

We ran the original shop and the fixed shop side by side in Docker, the original on port 3000 and the fixed one on port 3001, and sent the same requests to both. On the original, the forged author was saved, 30 reviews were overwritten, the reset reply contained the password hash, and there was no limit on tries. On the fixed shop, the review was saved under the real author, the overwrite was refused with an error, the reset reply had only id and email, and tries were blocked after about 10. We also ran the OWASP ZAP scanner. It found the login SQL injection in the original, but it does not detect these three problems, so we proved them by sending the requests ourselves.

How to run it

Original shop:
docker run -d --name juice-vuln -p 3000:3000 bkimminich/juice-shop

Fixed shop, from this branch:
docker build -t juice-patched .
docker run -d --name juice-fixed -p 3001:3000 juice-patched

Then open http://localhost:3000 for the original and http://localhost:3001 for the fixed one.

Please only run this on your own computer. The shop is made to be attacked and should never be put on the internet.
