/**
 * /**
 * Generic constants used in Server side  only.
 * Do not expose to public
 * Created by Shivam on 2/2/17.
 */

import { SESSION_COOKIE_NAME } from 'Constants/constants';

// Port the server listens on, default to 3000
export const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

export const SESSION_MANAGER_SECRET = 'XnRUU%2cJO5L%o_@3Ynu!29nud&$8e%a';

export const SESSION_MANAGER_SETTINGS = {
	secret: SESSION_MANAGER_SECRET,
	resave: false,
	saveUninitialized: true,
	cookie: { httpOnly: false, secure: false },
	name: SESSION_COOKIE_NAME,
};
