import React from 'react';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { fetchCities } from 'app/src/api/city';
import { fetchCurrencies } from 'app/src/api/currency';
import { fetchDomainConfig } from 'app/src/api/domain';
import { fetchLanguages } from 'app/src/api/language';
import Footer from 'app/src/components/common/footer';
import DesktopHeader from 'app/src/components/desktop/header';
import WhyHeadoutStrip from 'app/src/components/desktop/whyHeadoutStrip';
import MobileHeader from 'app/src/components/mobile/header';
import HeaderWrapper from 'app/src/components/mobile/headerWrapper';
import StickyFooter from 'app/src/components/mobile/stickyFooter';
import {
	checkIfBot,
	checkIfDesktop,
	getCFCountryCode,
	getCityCodeFromCookies,
	getCurrencyCodeFromCookies,
	getLanguageCodeFromParams,
	hasFallbackLangQuery,
} from 'app/src/utils/headers';

import StateProvider from 'State/providers/stateProvider';

import { DEFAULT_LANG, PAGE_TYPE } from 'Constants/constants';

import { canonicalUrl, isIndexed, title } from './constants';
import {
	italicUnderlineStyles,
	pageHeading,
	policyItem,
	policyList,
	policySectionStyles,
	sectionHeading,
} from './styles';
import type { TProps } from './types';

export const metadata: Metadata = {
	title,
	alternates: {
		canonical: canonicalUrl,
	},
	robots: {
		index: isIndexed,
	},
};

const PrivacyPolicyPage = async ({ params }: TProps) => {
	const headersList = headers();
	const host = headersList.get('host') as string;
	const cloudfrontCountryCode = getCFCountryCode();
	const isDesktop = checkIfDesktop();
	const currentCurrency = await getCurrencyCodeFromCookies();

	const currentLanguage = getLanguageCodeFromParams({
		languageParam: params.lang,
	});
	const isBot = checkIfBot();
	const currentCityCode = getCityCodeFromCookies();

	if (params.lang !== currentLanguage) {
		redirect(`/${currentLanguage}/privacy-policy/`);
	}
	if (currentLanguage === DEFAULT_LANG && !hasFallbackLangQuery()) {
		redirect(`/privacy-policy/`);
	}

	const [cities, domainConfig, languages, [currencies]] = await Promise.all([
		fetchCities({ isDesktop, languageCode: currentLanguage }),
		fetchDomainConfig({ domain: `https://${host}` }),
		fetchLanguages(),
		fetchCurrencies({
			cookieCurrency: currentCurrency,
			countryCode: cloudfrontCountryCode,
		}),
	]);

	const globalStateProps: Omit<
		Parameters<typeof StateProvider>[0],
		'children'
	> = {
		host,
		domainConfig,
		currentCurrency:
			currencies.find(currency => currency.code === currentCurrency) ||
			null,
		currentPage: PAGE_TYPE.PRIVACY_POLICY,
		currentCity:
			cities.find(city => city.cityCode === currentCityCode) || null,
		currentLanguage:
			languages.find(lang => lang.code === currentLanguage) || null,
		isBot,
		isMobileFromHeader: !isDesktop,
	};

	return (
		<StateProvider {...globalStateProps}>
			{isDesktop ? (
				<DesktopHeader languageParam={params.lang} />
			) : (
				<HeaderWrapper>
					<MobileHeader />
				</HeaderWrapper>
			)}
			<div className='core-column-container core-content-container-pad core-container-content-pad-mobile privacy-page'>
				<h1
					data-qa-marker={'privacy-policy-heading'}
					className={pageHeading}
				>
					Headout: Privacy Policy
				</h1>
				<p>
					<b>Last Updated:</b> 12th November 2024
				</p>
				<ol
					className={policyList}
					data-qa-marker={'privacy-policy-content'}
				>
					<li className={policySectionStyles}>
						<h2 className={sectionHeading}>
							Why this Privacy Policy?
						</h2>
						<ol>
							<li className={policyItem}>
								Headout is vigilant and committed towards the
								protection and management of User’s Personal
								Information. Thus, Headout has implemented this
								Privacy Policy that aims to safeguard the
								Personal Information of all the User(s).
							</li>
							<li className={policyItem}>
								This Policy, which is an integral part of
								Headout’s{' '}
								<Link href={'/terms-of-use/'}>
									Terms of Use
								</Link>
								, describes inter alia Headout’s procedures for
								the collection, processing, disclosure and
								protection of the User’s Personal Information
								when the User uses Our Platform. This Policy
								also intended to guide User(s) about their
								privacy rights. Under this Policy, we have also
								suggested how a User can contact Us in case they
								have any issues/doubts.
							</li>
							<li className={policyItem}>
								Please note that We use User’s Personal
								Information to inter alia provide them with the
								service(s) available on the Platform in the best
								possible manner, improvise the overall usage of
								the Platform and to carry out other processing
								activities outlined in this Policy.
							</li>
							<li className={policyItem}>
								This Privacy Policy shall not be applicable to
								third-party websites/apps that may be linked to
								Our Platform. Users are requested to refer to
								respective third-party websites/apps&apos;
								privacy policies to understand how their
								Personal Information will be collected and
								processed by such websites/apps.
							</li>
							<li className={policyItem}>
								This Privacy Policy shall be read along with the
								Terms of Use and all capitalized terms used, but
								not defined herein, shall have the respective
								meanings as ascribed to them in the Terms of
								Use.
							</li>
						</ol>
					</li>

					<li className={policySectionStyles}>
						<h2 className={sectionHeading}>
							How are You bound by the terms of this Privacy
							Policy?
						</h2>
						<ol>
							<li className={policyItem}>
								By using or accessing the Platform, You agree to
								the collection and use/processing of Personal
								Information in accordance with this Privacy
								Policy. This collection of information is
								necessary to provide the services on our
								Platform. If you do not share those, we will not
								be in a position to provide services. In case of
								any doubt reach out to us on{' '}
								<a href='mailto:privacy@headout.com'>
									privacy@headout.com
								</a>
								.
							</li>
						</ol>
					</li>
					<li className={policySectionStyles}>
						<h2 className={sectionHeading}>
							Terms referred to in Privacy Policy
						</h2>
						<p className={policyItem}>
							For the purposes of this Privacy Policy:
						</p>
						<ol>
							<li className={policyItem}>
								<b>Account</b> means a unique account created
								for You on the Platform to access Our service or
								parts of Our service.
							</li>
							<li className={policyItem}>
								<b>Company</b> (referred to as either
								&quot;Headout&quot;, &quot;the Company&quot;,
								&quot;We&quot;, &quot;Us&quot; or
								&quot;Our&quot; in this Agreement) refers to
								Headout. Inc., its affiliates, subsidiaries
								and/or any other body corporate related to
								Headout.
							</li>
							<li className={policyItem}>
								<b>Cookies</b> are small files that are placed
								on Your computer, mobile device, or any other
								device by Website/Platform, containing the
								details of Your browsing history among its many
								uses.
							</li>
							<li className={policyItem}>
								<b>Device</b> means any device that can be used
								to access the Platform such as a computer, a
								cellphone, or a digital tablet.
							</li>
							<li className={policyItem}>
								<b>Personal Information</b> is any information
								that relates to an identified or identifiable
								User who is a natural person and that is shared
								by such User while availing services available
								on the Platform. Headout collects this from the
								User for the purpose of providing services on
								the Platform and fulfilling its different legal
								obligations. Please refer to pointer 5 (What
								type of Personal Information is collected by
								Headout?) for detailed information.
							</li>
							<li className={policyItem}>
								<b>Platform</b> means Website and other related
								webpages, mobile applications and mobile site.
							</li>
							<li className={policyItem}>
								<b>Privacy Policy/Policy</b> means and includes
								this document and amendments that may be made to
								this document in future. This shall also include
								any other document that Headout may come up with
								in future around this policy.
							</li>
							<li className={policyItem}>
								<b>Social Media Platforms</b> refer to platforms
								like Facebook, Instagram etc. that are used to
								communicate with the Company in different
								scenarios and/or to create a login account on
								the Platform.
							</li>
							<li className={policyItem}>
								<b>Service Providers</b> refers to the sellers
								listed on Headout’s Platform including
								affiliates and other business partners.
							</li>
							<li className={policyItem}>
								<b>Third Party Vendors</b> refers to third-party
								companies or individuals that may be engaged by
								the Company for the smooth and error-free
								performance of the Platform. These third parties
								may also be engaged by the Company for better
								facilitation of services available on the
								Platform which includes analysing Your usage of
								the Platform.
							</li>
							<li className={policyItem}>
								<b>Website</b> refers to{' '}
								<a href='https://headout.com'>
									www.headout.com
								</a>
							</li>
							<li className={policyItem}>
								<b>You/Your</b> shall mean the User.
							</li>
						</ol>
					</li>
					<li className={policySectionStyles}>
						<h2 className={sectionHeading}>
							Why does Headout collect Your Personal Information?
						</h2>
						<ol>
							<li className={policyItem}>
								Headout is a platform that connects a User with
								the Service Provider and facilitates bookings of
								different experiences and events listed on the
								Platform by the Service Provider. Accordingly,
								the Personal Information and other related
								information are collected by Us to inter alia
								help Us provide You the services available on
								the Platform and also to carry out other
								processing activities outlined in this Policy.
							</li>
						</ol>
					</li>
					<li className={policySectionStyles}>
						<h2 className={sectionHeading}>
							What type of information is collected by Headout?
						</h2>
						<ol>
							<li className={policyItem}>
								Personal Information:
								<ol>
									<li className={policyItem}>
										The Personal Information that We collect
										about You depends on various variables
										including but not limited to the context
										of Your interactions with Us, the
										products, services, and features that
										You use, Your location, and the
										applicable laws. The Personal
										Information collected by Us can be
										divided into two heads i.e.
										Non-Identifiable Personal Information
										and Personally Identifiable Information.
									</li>
									<li className={policyItem}>
										&quot;Non-Identifiable Personal
										Information&quot; is information that
										cannot be used to identify You or a
										person in specific. This data could also
										be anonymous in nature. This data
										includes but is not limited to
										aggregated data around the use of
										services available on the Platform,
										masked IP addresses etc. <br />
										&quot;Personally Identifiable
										Information&quot; is information that is
										personally identifiable to You and that
										can be used to distinguish or trace Your
										identity. This information is also
										collected by Us in order to provide You
										with access to certain features of Our
										Platform. This information includes but
										is not limited to information such as
										name, social security number, date and
										place of birth, phone number, address,
										email ID, payment/card details etc.
									</li>
								</ol>
							</li>
							<li className={policyItem}>
								Automated Information:
								<ol>
									<li className={policyItem}>
										When You access Our Platform, some of
										Your information gets automatically
										captured. This automated information
										that We capture falls under the
										Non-Identifiable Personal Information
										category. Following are the broad types
										of information that get automatically
										captured:
										<ul>
											<li className={policyItem}>
												Device information such as the
												browser used for accessing the
												Platform, the device used for
												accessing the Platform,
												operating system, application
												version number etc.
											</li>
											<li className={policyItem}>
												IP information is also captured
												when You access the Platform.
											</li>
											<li className={policyItem}>
												Behavioural information i.e. how
												You are accessing Our Platform,
												What different sections of the
												Platform You access, duration of
												Your access etc.
											</li>
											<li className={policyItem}>
												Date and time when You access
												Our Platform.
											</li>
										</ul>
									</li>
									<li className={policyItem}>
										All the aforesaid information captured
										automatically is used for the following
										purposes:
										<ul>
											<li className={policyItem}>
												To ensure the security of Our IT
												systems, for example, to defend
												against specific attacks on Our
												systems and to recognize attack
												patterns;
											</li>
											<li className={policyItem}>
												To load balance, i.e., to
												distribute access to Our
												Platform across several devices
												and to be able to offer You the
												fastest loading times;
											</li>
											<li className={policyItem}>
												To understand Your demographics,
												interests, and behaviour so that
												the best services can be
												provided to You;
											</li>
											<li className={policyItem}>
												In the event of specific
												indications of criminal
												offences, to enable criminal
												prosecution, avoidance of harm,
												or legal punishment;
											</li>
										</ul>
									</li>
								</ol>
							</li>
							<li className={policyItem}>
								Cookies:
								<ol>
									<li className={policyItem}>
										Additionally, We also use different
										types of cookies to track Your usage of
										Our Platform and store certain
										information that further helps us to
										provide You with more personalized
										services. There are certain cookies that
										may get placed on Your Device because of
										Your usage of any services available on
										Our Platform.
									</li>
									<li className={policyItem}>
										Broadly, We use two different sets of
										technologies under this head i.e.:
										<ul>
											<li className={policyItem}>
												<b>
													Cookies or Browser Cookies.
												</b>{' '}
												it is a small file that
												automatically gets placed on
												Your Device when You access Our
												Platform. You can instruct Your
												browser to refuse all Cookies or
												to indicate when a cookie should
												be saved. In case, if You do not
												accept Our Cookies, You may not
												be able to use some parts of Our
												Platform.{' '}
											</li>
											<li className={policyItem}>
												<b>Web Beacons.</b> Also
												referred to as clear gifs, pixel
												tags, and single-pixel gifs that
												are attached in various sections
												of Our Platform and Our emails
												that permit us to monitor and
												understand the activity of
												Users.
											</li>
										</ul>
									</li>
									<li className={policyItem}>
										These Cookies stored on Your Device can
										be &quot;Persistent&quot; or
										&quot;Session&quot; Cookies. Persistent
										Cookies are the ones that remain on Your
										Device even when You go offline,
										whereas, Session Cookies are
										automatically deleted as soon as You
										close Your web browser.
									</li>
									<li className={policyItem}>
										We use both Session and Persistent
										Cookies for the purposes set out below:
										<ul>
											<li className={policyItem}>
												<b>
													Necessary / Essential
													Cookies
												</b>
												<ul className='unstyled-list'>
													<li className='reduced-margin-top'>
														<span
															className={
																italicUnderlineStyles
															}
														>
															Type:
														</span>{' '}
														Session Cookies
													</li>
													<li className='reduced-margin-top'>
														<span
															className={
																italicUnderlineStyles
															}
														>
															Purpose:
														</span>{' '}
														These Cookies are
														essential for You to
														access different
														sections of the Platform
														and if these are not
														allowed You may not be
														able to access the
														services available on
														the Platform. These
														cookies further help us
														to authenticate the
														Users and prevent any
														sort of fraudulent
														activity on the
														Platform.
													</li>
												</ul>
											</li>
											<li className={policyItem}>
												<b>
													Cookies Policy / Notice
													Acceptance Cookies
												</b>
												<ul className='unstyled-list'>
													<li className='reduced-margin-top'>
														<span
															className={
																italicUnderlineStyles
															}
														>
															Type:
														</span>{' '}
														Persistent Cookies
													</li>
													<li className='reduced-margin-top'>
														<span
															className={
																italicUnderlineStyles
															}
														>
															Purpose:
														</span>{' '}
														These Cookies identify
														if Users have accepted
														the use of Cookies.
													</li>
												</ul>
											</li>
											<li className={policyItem}>
												<b>Functionality Cookies</b>
												<ul className='unstyled-list'>
													<li className='reduced-margin-top'>
														<span
															className={
																italicUnderlineStyles
															}
														>
															Type:
														</span>{' '}
														Persistent Cookies
													</li>
													<li className='reduced-margin-top'>
														<span
															className={
																italicUnderlineStyles
															}
														>
															Purpose:
														</span>{' '}
														These Cookies allow us
														to remember choices You
														make when You use the
														Platform, such as
														remembering Your login
														details or language
														preference. The larger
														purpose of these Cookies
														is to provide You with a
														more personalized
														experience every time
														You use the Platform.
													</li>
												</ul>
											</li>
										</ul>
									</li>
								</ol>
							</li>
						</ol>
					</li>
					<li className={policySectionStyles}>
						<h2 className={sectionHeading}>
							For what do We use Your Personal Information and
							with whom do We share it?
						</h2>
						<ol>
							<li className={policyItem}>
								Your Personal Information collected while You
								access Our Platform is used only for lawful
								purposes and with an aim to provide You the
								services. We do not sell or rent this
								information to anyone nor do We share Your
								information with any third party, unless
								otherwise provided under the applicable law and
								specified in this Privacy Policy and/or other
								than as necessary to fulfil Your request.
							</li>
							<li className={policyItem}>
								The Personal Information collected from You is
								used in the following manner:
								<ol>
									<li className={policyItem}>
										<span className={italicUnderlineStyles}>
											For booking purposes:
										</span>{' '}
										We use Your Personal Information, which
										may include Your name, email ID, payment
										details etc., to ensure that You and
										Your fellow travellers, if any, can
										complete and secure a booking.
									</li>
									<li className={policyItem}>
										<span className={italicUnderlineStyles}>
											For marketing purposes:
										</span>{' '}
										We do run marketing and promotional
										campaigns along with the Service
										Providers and/or any other third parties
										and We may use Personal Information,
										which may include name, email ID,
										contact details etc., to ensure that
										requisite benefits are passed on to You
										under such marketing and promotional
										campaigns. Additionally, You may also
										receive emails/notifications regarding
										marketing campaigns, newsletters, reward
										programs and exclusive promotions
										offering special deals.
									</li>
									<li className={policyItem}>
										For other reasons: We may also use Your
										Personal Information for several other
										reasons that include but are not limited
										to –
										<ul>
											<li className={policyItem}>
												Provide, maintain and improvise
												Our services;
											</li>
											<li className={policyItem}>
												Communicate with You for
												different purposes including but
												not limited to keep You informed
												about any updates around the
												booking made by You;
											</li>
											<li className={policyItem}>
												Any changes made on the
												Platform;
											</li>
											<li className={policyItem}>
												For customer service purposes;
											</li>
											<li className={policyItem}>
												For seeking reviews of services;
											</li>
											<li className={policyItem}>
												For survey purposes;
											</li>
											<li className={policyItem}>
												For banking purposes.
											</li>
										</ul>
									</li>
								</ol>
							</li>
							<li className={policyItem}>
								We share Your information with various third
								parties, including parties in third countries
								outside the United States of America, for
								purposes as mentioned hereinbelow:
								<ol>
									<li className={policyItem}>
										<b>With Third Party Vendors:</b> We may
										share Your Personal Information with
										Third Party Vendors to monitor and
										analyze the use of Our Service, and to
										contact You.
									</li>
									<li className={policyItem}>
										<b>With affiliates:</b> We may share
										Your Personal Information with Our
										affiliates, in which case We will
										require those affiliates to honour this
										Privacy Policy. Affiliates include Our
										parent company and any other
										subsidiaries, joint venture partners, or
										other companies that We control or that
										are under common control with Us.
									</li>
									<li className={policyItem}>
										<b>With payment partners:</b> for
										completing a booking on Our Platform You
										will be required to make a payment and
										while doing so, We will process the
										relevant Personal Information required
										in each case depending on the selected
										payment method. Similarly, some of Your
										Personal Information will be processed
										by parties who assist in the processing
										of the payment including but not limited
										to payment gateways, banking partners or
										any other third party that may be
										engaged in such process.{' '}
									</li>
									<li className={policyItem}>
										<b>
											With service providers/business
											partners:
										</b>{' '}
										We may share Your Personal Information
										with Our business partners to offer You
										certain products, services, or
										promotions.
									</li>
									<li className={policyItem}>
										<b>With a corporate:</b> We may share or
										transfer Your Personal Information with
										a corporate in connection with, or
										during negotiations of, any merger, sale
										of Company assets, financing, or
										acquisition of all or a portion of Our
										business to another company.
									</li>
									<li className={policyItem}>
										<b>With other users:</b> when You share
										Personal Information or otherwise
										interact in the public with other Users
										on Our Platform or any other
										third-party/social media platforms, such
										information may be viewed by all users
										and may be publicly distributed outside.
										If You interact with other Users or
										register through third-party/social
										media platforms, Your contacts on the
										third-party/social media platforms may
										see Your name, profile, pictures, and
										description of Your activity. Similarly,
										other users will be able to view
										descriptions of Your activity,
										communicate with You, and view Your
										profile.
									</li>
									<li className={policyItem}>
										Apart from the scenarios enumerated
										hereinabove, Your Personal Information
										may further be disclosed, if required:
										<ul>
											<li className={policyItem}>
												By law, by court order, by any
												enforcement authority or in
												reference to any legal purposes;
											</li>
											<li className={policyItem}>
												For audit and compliance
												purposes;
											</li>
											<li className={policyItem}>
												For any other purpose that is in
												the larger interest of You as a
												User.
											</li>
										</ul>
									</li>
								</ol>
							</li>
							<li className={policyItem}>
								Some of the third parties/vendors may choose to
								retain some of Your Personal Information.
								However, that is for limited purposes to provide
								You with services in compliance with the Terms
								of Use. Please note that these third
								parties/vendors have informed us that they are
								compliant with respective privacy laws and have
								a detailed privacy policy in place. If You want
								to know about these third parties/vendors you
								can raise a request by writing on{' '}
								<a href='mailto:privacy@headout.com'>
									privacy@headout.com
								</a>{' '}
								and we will try to address such requests in best
								possible manner.
							</li>
						</ol>
					</li>
					<li className={policySectionStyles}>
						<h2 className={sectionHeading}>
							User generated content and social media platforms:
						</h2>

						<ol>
							<li className={policyItem}>
								Any content that is uploaded, submitted and/or
								posted by Users including but not limited to
								reviews, ratings, chats or discussions on the
								Platform or any social media platform is
								collectively referred to as,{' '}
								<b>&quot;User Content&quot;</b>. User shall be
								solely responsible for the authenticity and
								correctness of all the User Content.
							</li>
							<li className={policyItem}>
								User Content posted by any User is visible to
								the other Users accessing the Platform or the
								social media platform where such User Content is
								posted. User agrees to have no objection
								regarding the same.
							</li>
							<li className={policyItem}>
								We may allow Users to create an account on the
								Platform using their personal social media
								accounts such as Facebook, Google etc. In such a
								scenario, We may capture some of Your Personal
								Information from Your social media account like
								Your first name, last name, email address, phone
								number, etc.
							</li>
							<li className={policyItem}>
								Further, when You interact with us on social
								media or through Our posts, We may collect and
								process the information that You may provide us
								during such interactions. This may happen when
								You &quot;Like&quot;, &quot;Share&quot;, or
								&quot;Retweet&quot; a post, leave a comment, or
								submit other content on Our social media
								platform. The processing of data in this regard
								is done in compliance with relevant privacy laws
								and to provide You with the best of services.
								Please also note that upon such usage of social
								media platforms, the privacy policies of those
								social media platforms and the privacy settings
								You have made with those social media platforms
								will also apply.
							</li>
						</ol>
					</li>
					<li className={policySectionStyles}>
						<h2 className={sectionHeading}>
							Data collection from Children
						</h2>
						<ol>
							<li className={policyItem}>
								As per Our Terms of Use, We suggest that only a
								person who has attained the age of majority
								shall make the booking on the Platform. However,
								there could be certain scenarios where a booking
								will be made for children by a person who has
								attained the age of majority. For such
								scenarios, We would like to state that at
								Headout We value the privacy of everyone
								including children. If We receive the Personal
								Information of a child/ minor, We ensure that
								such information is processed lawfully and to
								the extent that consent is received for
								processing such information from a person of
								majority. In the event Headout becomes aware
								that the User is a minor or below the legal age
								to consent in the jurisdiction concerned,
								Headout reserves its right to terminate all
								services to such User/ Account without any prior
								notice.
							</li>
						</ol>
					</li>
					<li className={policySectionStyles}>
						<h2 className={sectionHeading}>
							For how long do We keep Your Personal Information?
						</h2>
						<ol>
							<li className={policyItem}>
								Your Personal Information is retained on Our
								servers for such a period as may be required to
								meet the purpose for which such information was
								collected. However, We may retain Your Personal
								Information for a longer period, if in case
								required by law. Where Your personal data is no
								longer required We will ensure it is either
								securely deleted or stored in a way which means
								it will no longer be used by the business.
							</li>
						</ol>
					</li>
					<li className={policySectionStyles}>
						<h2 className={sectionHeading}>
							How do We protect Your Personal Information?
						</h2>
						<ol>
							<li className={policyItem}>
								We have put in place reasonable security
								measures to keep Your Personal Information
								guarded against any form of unauthorized access.
								Under this process of keeping Your Personal
								Information guarded, We have deployed security
								protocols as well as technical and physical
								limitations on access. Please be assured that
								Your Personal Information can only be accessed
								by authorized personnel who are permitted to
								access Personal Information in the course of
								their work.
							</li>
						</ol>
					</li>
					<li className={policySectionStyles}>
						<h2 className={sectionHeading}>
							Where do We store Your Personal Information?
						</h2>
						<ol>
							<li className={policyItem}>
								Your Personal Information is stored in personnel
								files or within the electronic records (on
								servers in the USA or other countries) of
								Headout.
							</li>
						</ol>
					</li>
					<li className={policySectionStyles}>
						<h2 className={sectionHeading}>
							Your rights towards Your Personal Information
						</h2>
						<ol>
							<li className={policyItem}>
								If you have a data privacy request, such as
								accessing or deleting your data, please reach
								out to us at{' '}
								<a href='mailto:privacy@headout.com'>
									privacy@headout.com
								</a>
								. We will address your request and respond
								within the applicable legal timeframe. You can
								also request a copy of the information we hold
								about you by emailing the same address. For any
								complaints regarding the processing of your
								personal information, feel free to contact us at
								the same email id. If you have any inquiries or
								concerns that require the attention of our Data
								Protection Officer (DPO), kindly direct your
								request to{' '}
								<a href='mailto:dpo@headout.com'>
									dpo@headout.com
								</a>
								, and our DPO will assist you accordingly
							</li>
							<li className={policyItem}>
								When handling any of these requests described
								above, We have the right to check the identity
								of the requester to ensure that he/she is the
								person entitled to make the request. In case of
								any complaint/disputes, You have the right to
								contact the supervisory authority of Your
								choice.
							</li>
						</ol>
					</li>
					<li className={policySectionStyles}>
						<h2 className={sectionHeading}>
							Changes to Our Privacy Policy
						</h2>
						<ol>
							<li className={policyItem}>
								We may update Our Privacy Policy from time to
								time. We will notify You of any changes by
								posting the new Privacy Policy on this page. We
								will also put a &quot;Last updated&quot; date
								tag at the top of this Policy, whenever it
								stands updated. You are advised to review this
								Privacy Policy periodically for any changes.
								Changes to this Privacy Policy are effective
								when they are posted on this page.
							</li>
						</ol>
					</li>
				</ol>
			</div>
			{isDesktop && <WhyHeadoutStrip languageParam={params.lang} />}
			{!isDesktop && <StickyFooter cities={cities} />}
			<Footer languageParam={params.lang} />
		</StateProvider>
	);
};

export default PrivacyPolicyPage;
