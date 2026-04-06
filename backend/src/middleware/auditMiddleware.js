const { AuditTrail } = require('../models');

const auditLogger = (entityType) => {
  return async (req, res, next) => {
    // Determine the action based on the HTTP method
    let action = '';
    switch (req.method) {
      case 'POST':
        action = 'CREATE';
        break;
      case 'PUT':
      case 'PATCH':
        action = 'UPDATE';
        break;
      case 'DELETE':
        action = 'DELETE';
        break;
      default:
        // We only audit mutations (POST, PUT, DELETE)
        return next();
    }

    // Capture the original send function to intercept the response
    const originalSend = res.send;

    res.send = function (body) {
      res.send = originalSend;

      // Only log if the request was successful
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try {
          // Attempt to parse JSON response body to get the entity ID
          const parsedBody = JSON.parse(body);
          const entityId = parsedBody.id || (req.params && req.params.id) || null;
          
          AuditTrail.create({
            user_id: req.user ? req.user.id : null,
            action,
            entity_type: entityType,
            entity_id: entityId,
            details_json: req.body // Log the payload that was sent
          }).catch(err => console.error('Error logging audit trail:', err));
        } catch (e) {
          console.error('Error parsing response body for audit trail');
        }
      }

      return res.send(body);
    };

    next();
  };
};

module.exports = { auditLogger };
