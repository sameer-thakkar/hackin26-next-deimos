import React, { useState } from 'react';
import { useDispatch } from 'react-redux';

import withCookies from 'HOC/withCookies';

import Logo from 'Containers/common/logo';

import Button from 'Components/common/button';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { authenticateAffiliate } from 'Thunks/user';

const AffiliatesLogin = ({ cookies }: any) => {
	const intl = useIntlAdapter();
	const dispatch = useDispatch();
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
		await dispatch(authenticateAffiliate({ creds, cookies }) as any);
		setAuthAttemptLock(false);
	};

	return (
		<div className='affiliates-login-container'>
			<div className='card'>
				<div className='text-center logo-container'>
					{/* @ts-expect-error TS(2739): Type '{ clickUrl: string; }' is missing the follow... Remove this comment to see the full error message */}
					<Logo clickUrl='/' />

					<h3 className='text-muted affiliates-login-title'>
						{intl.t('FT_AFFILIATES_PORTAL')}
					</h3>
				</div>

				<form className='card-body' onSubmit={tryAuth}>
					<label htmlFor='affiliates-email' className='m-y-1 d-block'>
						{/* @ts-ignore-next-line. To be fixed by the code owner */}
						{intl.t('CMN_CONTACT.EMAIL')} <br />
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
						{intl.t('CMN_SIGN_IN')}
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

const createAffiliatePage = (comp: any) => withCookies(comp);

const AffiliatePage = createAffiliatePage(AffiliatesLogin);

export default AffiliatePage;
