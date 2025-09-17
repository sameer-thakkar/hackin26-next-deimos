import React, { useState } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import withCookies from 'HOC/withCookies';

import Logo from 'Containers/common/logo';

import Button from 'Components/common/button';

import { getCitiesMap } from 'Utils/stateUtils';

import { authenticateAffiliate } from 'Thunks/user';

import { strings } from 'Constants/strings';

const AffiliatesLogin = ({ authenticate, cookies }: any) => {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [attemptingAuth, setAuthAttemptLock] = useState(false);

	const tryAuth = async (e: any) => {
		e.preventDefault();

		if (attemptingAuth) return;

		setAuthAttemptLock(true);
		const creds = {
			email,
			password,
		};
		await authenticate({
			creds,
			cookies,
		});
		setAuthAttemptLock(false);
	};

	return (
		<div className='affiliates-login-container'>
			<div className='card'>
				<div className='text-center logo-container'>
					{/* @ts-expect-error TS(2739): Type '{ clickUrl: string; }' is missing the follow... Remove this comment to see the full error message */}
					<Logo clickUrl='/' />

					<h3 className='text-muted affiliates-login-title'>
						{strings.FT_AFFILIATES_PORTAL}
					</h3>
				</div>

				<form className='card-body' onSubmit={tryAuth}>
					<label htmlFor='affiliates-email' className='m-y-1 d-block'>
						{/* @ts-ignore-next-line. To be fixed by the code owner */}
						{strings.CMN_CONTACT.EMAIL} <br />
						<input
							id='affiliates-email'
							type='email'
							className='core-text-input-box d-block'
							value={email}
							onChange={e => setEmail(e.target.value)}
							required={true}
						/>
					</label>

					<label htmlFor='affiliates-pass' className='m-y-1 d-block'>
						Password <br />
						<input
							id='affiliates-pass'
							type='password'
							className='core-text-input-box d-block'
							value={password}
							onChange={e => setPassword(e.target.value)}
							required={true}
						/>
					</label>
					<Button
						styleClassName='d-block m-y-1 f-12'
						type='submit'
						disabled={attemptingAuth}
					>
						{strings.CMN_SIGN_IN}
					</Button>
					<hr className='card-sep' />
					<p className='text-muted text-center'>
						By signing in, you agree to our terms and data policy.
					</p>
				</form>
			</div>
		</div>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	paramLang: ownProps.router.query.lang,
	citiesMap: getCitiesMap(state),
});

const mapDispatchToProps = {
	authenticate: authenticateAffiliate,
};

const createAffiliatePage = (comp: any) =>
	withCookies(withRouter(connect(mapStateToProps, mapDispatchToProps)(comp)));

const AffiliatePage = createAffiliatePage(AffiliatesLogin);

export default AffiliatePage;
