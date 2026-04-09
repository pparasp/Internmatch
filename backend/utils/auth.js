const config = require('../config');

let authService;

if (config.useAws) {
  // ── AWS COGNITO MODE ─────────────────────────────────────────
  try {
    const { CognitoJwtVerifier } = require('aws-jwt-verify');

    const verifier = CognitoJwtVerifier.create({
      userPoolId: config.aws.cognitoUserPoolId,
      tokenUse: 'access',
      clientId: config.aws.cognitoClientId,
    });

    authService = {
      name: 'cognito',

      async generateToken() {
        throw new Error('Token generation handled by Cognito hosted UI');
      },

      async verifyToken(token) {
        const payload = await verifier.verify(token);
        return {
          id: payload.sub,
          email: payload.email,
          role: payload['custom:role'] || 'student',
        };
      },
    };

    console.log('🔐 Auth: AWS Cognito');
  } catch (err) {
    console.error('❌ Failed to initialize Cognito auth:', err.message);
    process.exit(1);
  }
} else {
  // ── LOCAL JWT MODE ───────────────────────────────────────────
  const jwt = require('jsonwebtoken');

  authService = {
    name: 'jwt',

    generateToken(payload) {
      return jwt.sign(payload, config.auth.jwtSecret, {
        expiresIn: config.auth.jwtExpiresIn,
      });
    },

    verifyToken(token) {
      return new Promise((resolve, reject) => {
        jwt.verify(token, config.auth.jwtSecret, (err, decoded) => {
          if (err) reject(err);
          else resolve(decoded);
        });
      });
    },
  };

  console.log('🔑 Auth: Local JWT');
}

module.exports = authService;
