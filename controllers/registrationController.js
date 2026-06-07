const service = require("../services/registrationService");
exports.registerUser = service.register;
exports.cancelRegistration = service.cancel;