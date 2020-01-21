import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Cookies, withCookies } from 'react-cookie';
import Logo from './logo';
import UrlUtils from 'Utils/urlUtils';
import Button from 'Components/core/common/button';
import { authenticateAffiliate } from 'Thunks/user';
import asDesktopServerPage from 'Server/desktop/asDesktopServerPage';

class AffiliatesLogin extends React.PureComponent {
	static propTypes = {
		authenticateAffiliate: PropTypes.func.isRequired,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	constructor() {
		super();

		this.state = {
			email: '',
			pass: '',
			tryingAuth: false,
		};
	}

	tryAuth = async e => {
		e.preventDefault();

		if (this.state.tryingAuth) return;

		this.setState({ tryingAuth: true });
		const creds = {
			email: this.state.email,
			password: this.state.pass,
		};
		await this.props.authenticateAffiliate({
			creds,
			cookies: this.props.cookies,
		});
		this.setState({ tryingAuth: false });
	};

	render() {
		const { email, pass, tryingAuth } = this.state;

		return (
			<div className='affiliates-login-container'>
				<div className='card'>
					<div className='text-center logo-container'>
						<Logo clickUrl='/' />

						<h3 className='text-muted affiliates-login-title'>
							Affiliates
						</h3>
					</div>

					<form className='card-body' onSubmit={this.tryAuth}>
						<label
							htmlFor='affiliates-email'
							className='m-y-1 d-block'
						>
							Email <br />
							<input
								id='affiliates-email'
								type='email'
								className='core-text-input-box d-block'
								value={email}
								onChange={e =>
									this.setState({ email: e.target.value })
								}
								required={true}
							/>
						</label>

						<label
							htmlFor='affiliates-pass'
							className='m-y-1 d-block'
						>
							Password <br />
							<input
								id='affiliates-pass'
								type='password'
								className='core-text-input-box d-block'
								value={pass}
								onChange={e =>
									this.setState({ pass: e.target.value })
								}
								required={true}
							/>
						</label>
						<Button
							styleClassName='d-block m-y-1 f-12'
							type='submit'
							disabled={tryingAuth}
						>
							Sign In
						</Button>
						<hr className='card-sep' />
						<p className='text-muted text-center'>
							By signing in, you agree to our terms and data
							policy.
						</p>
					</form>
				</div>
			</div>
		);
	}
}

const mapDispatchToProps = dispatch => ({
	authenticateAffiliate: ({ creds, cookies }) =>
		dispatch(authenticateAffiliate({ creds, cookies })),
});

const prePush = () => Promise.resolve();

const preRender = () => Promise.resolve();

const getTitle = () => 'Affiliates | Headout';
const getCanonicalUrl = () => `${UrlUtils.getBaseUrl()}/affiliates/login`;

const asAffiliateServerPage = asDesktopServerPage({
	getTitle,
	getCanonicalUrl,
	prePush,
	preRender,
});
const createAffiliatePage = comp =>
	asAffiliateServerPage(
		connect(
			undefined,
			mapDispatchToProps,
		)(comp),
	);

const AffiliatePage = createAffiliatePage(AffiliatesLogin);

export default withCookies(AffiliatePage);
