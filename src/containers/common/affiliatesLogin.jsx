import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Map } from 'immutable';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import Logo from './logo';
import { constructCityURL, getApiString } from 'Utils/urlUtils';
import Button from 'Components/common/button';
import { authenticateAffiliate } from 'Thunks/user';
import {
	getCategoryMap,
	getCitiesMap,
	getHost,
	getSuperCategoryIdsByCityCode,
	isDigitalExperienceCity,
} from 'Utils/stateUtils';

class AffiliatesLogin extends React.PureComponent {
	static propTypes = {
		authenticateAffiliate: PropTypes.func.isRequired,
		cookies: PropTypes.object.isRequired,
		currentCityCode: PropTypes.string,
		citiesMap: PropTypes.instanceOf(Map).isRequired,
		paramLang: PropTypes.string,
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
		const { currentCityCode, citiesMap, paramLang } = this.props;

		return (
			<div className='affiliates-login-container'>
				<div className='card'>
					<div className='text-center logo-container'>
						<Logo
							clickUrl={constructCityURL({
								currentCityCode,
								citiesMap,
								paramLang,
							})}
						/>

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

const mapStateToProps = (state, ownProps) => {
	const paramLang = ownProps.router.query.lang;
	return {
		paramLang,
		citiesMap: getCitiesMap(state),
	};
};
const mapDispatchToProps = dispatch => ({
	authenticateAffiliate: ({ creds, cookies }) =>
		dispatch(authenticateAffiliate({ creds, cookies })),
});

const createAffiliatePage = comp =>
	withRouter(connect(mapStateToProps, mapDispatchToProps)(comp));

const AffiliatePage = createAffiliatePage(AffiliatesLogin);

export default withCookies(AffiliatePage);
