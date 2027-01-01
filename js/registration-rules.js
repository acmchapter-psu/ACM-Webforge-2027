/*
 * Checks a registration. Knows nothing about the page or the network.
 *
 *   WebForge.checkRegistration(values, maxTeamSize)
 *     -> { registration }  a clean copy, ready to send
 *     -> { errors }        { fieldName: textKey }
 *
 * Teammate errors use the names "teammate1", "teammate2" and so on.
 */
(function (root) {
  const WebForge = (root.WebForge = root.WebForge || {});
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const clean = (value) => String(value || "").trim();

  // Arabic keyboards can type Arabic digits, so accept them and store the usual ones.
  const digits = (value) =>
    clean(value)
      .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));

  WebForge.checkRegistration = function (values, maxTeamSize) {
    const errors = {};
    const registration = {
      fullName: clean(values.fullName),
      universityId: digits(values.universityId),
      universityEmail: clean(values.universityEmail),
      phoneNumber: digits(values.phoneNumber).replace(/[\s-]/g, ""),
      major: clean(values.major),
      teamName: clean(values.teamName),
      teammates: [],
      // Hidden from people. If it is filled in, the sender is probably a bot.
      website: clean(values.website),
    };

    for (const field of ["fullName", "major", "teamName"]) {
      if (!registration[field]) errors[field] = `register.error.${field}`;
    }
    if (!/^\d{9}$/.test(registration.universityId)) {
      errors.universityId = "register.error.universityId";
    }
    if (
      !EMAIL.test(registration.universityEmail) ||
      !/@psu\.edu\.sa$/i.test(registration.universityEmail)
    ) {
      errors.universityEmail = "register.error.universityEmail";
    }
    if (!/^(0\d{9}|[1-9]\d{8})$/.test(registration.phoneNumber)) {
      errors.phoneNumber = "register.error.phoneNumber";
    }

    (values.teammates || []).forEach((value, index) => {
      const email = clean(value);
      if (!email) return;
      if (!EMAIL.test(email)) {
        errors[`teammate${index + 1}`] = "register.error.teammate";
      } else if (index >= maxTeamSize - 1) {
        errors[`teammate${index + 1}`] = "register.error.teamSize";
      } else if (!registration.teammates.includes(email)) {
        registration.teammates.push(email);
      }
    });

    return Object.keys(errors).length ? { errors } : { registration };
  };
})(globalThis);
