import React from 'react';
import { connect } from 'react-redux';

import { getBaseUrl } from 'Utils/urlUtils';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';

type PrivacyPolicyElementsProps = {
	onMountDispatch?: (...args: any[]) => any;
};

class PrivacyPolicyElements extends React.Component<PrivacyPolicyElementsProps> {
	componentDidMount() {
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		this.props.onMountDispatch();
	}

	/*
		If you're changing this content. Please also change in src/html/privacy-policy.html
	 */
	render() {
		return (
			<div className='core-column-container core-content-container-pad core-container-content-pad-mobile'>
				<h1 className='compliance-page-heading-1'>Privacy Policy</h1>
				<p>
					This document represents a legal document that serves as our
					privacy policy (“Privacy Policy”). It governs the privacy
					terms of our Website. Our Privacy Policy is part of our
					Legal Terms. Capitalized terms, unless otherwise defined
					below, have the meaning specified within the Definitions
					section our{' '}
					<a href='https://www.headout.com/terms-of-use'>
						Terms of Use
					</a>
					.
				</p>
				<p>
					The last update to our Privacy Policy was posted on
					https://www.headout.com/privacy-policy.
				</p>

				<h2 className='compliance-page-heading-2'>Your Privacy</h2>
				<p>
					Headout Inc. (“<b>Headout</b>”) follows all legal
					requirements to protect your privacy. Our Privacy Policy is
					a legal statement that explains how we may collect
					information from you, how we may share your information, and
					how you can limit our sharing of your information.
				</p>
				<p>
					We break up the types of information you share into Non
					Personal Information and Personally Identifiable
					Information.
				</p>
				<p>
					"Non Personal Information" is information that is not
					personally identifiable to you and that we automatically
					collect when you access our Website with a web browser.
				</p>
				<p>
					"Personally Identifiable Information" is non-public
					information that is personally identifiable to you and
					obtained in order for us to provide you within access to
					certain features of our Website. This can include
					information about your Entity as a Provider or as a Member
					when making purchases from a Provider. Personally
					Identifiable Information may include information such as
					your email address, physical location, business name, and
					other related information that you provide to us or that we
					obtain about you. It may also include any images that upload
					when using our Website as well as credit card or other
					payment information that you may present when making a
					purchase from a Provider through our Website (
					<b>
						please note the important exception below under Online
						Purchases regarding payment information provided through
						our Website
					</b>
					).
				</p>

				<h2 className='compliance-page-heading-2'>
					Information We Collect
				</h2>
				<p>
					Generally, you control the amount and type of information
					you provide to <b>Headout</b> when using our Website.
				</p>
				<p>
					As a Visitor, you can browse our Website to find out more
					about our Website. You are not required to provide us with
					any Personally Identifiable Information as a Visitor.
				</p>
				<p>
					However, if registered as a Member, you must provide
					Personally Identifiable Information to <b>Headout</b> in
					order for us to provide you with certain features our
					Website. As a Member, we collect your Personally
					Identifiable Information in the following ways:
				</p>
				<h3 className='compliance-page-heading-3'>
					At Member Registration
				</h3>
				<p>
					When you register for membership, we collect your name and
					email address so that we can communicate with you about our
					Website.
				</p>
				<h3 className='compliance-page-heading-3'>
					Participation in Our Website
				</h3>
				<p>
					You can upload Member Content as part of using our Website.
					You should take great care in what you may upload so as not
					to infringe on your own privacy or that of others. We don’t
					have a duty to review what you upload.
				</p>
				<h3 className='compliance-page-heading-3'>Online Purchases</h3>
				<p>
					Members can make purchases of products/services from a
					Provider through our Website. The payment information you
					provide clearly contains Personally Identifiable
					Information. However, any payment information that you give
					to a Provider outside of our Website is not subject to this
					Privacy Policy.
				</p>
				<h3 className='compliance-page-heading-3'>Online Forms</h3>
				<p>
					There may be online forms used in our Website. The
					information you enter into these online forms may contain
					Personally Identifiable Information.
				</p>

				<h2 className='compliance-page-heading-2'>
					Computer Information Collected
				</h2>
				<p>
					When you use our Website, <b>Headout</b> automatically
					collects certain computer information by the interaction of
					your mobile phone or web browser with our Website. Such
					information is typically considered Non Personal
					Information. <b>Headout</b> also collects the following:
				</p>
				<h3 className='compliance-page-heading-3'>Cookies</h3>
				<p>
					Our Website uses “Cookies” to identify the areas of our
					Website that you have visited. A Cookie is a small piece of
					data stored on your computer or mobile device by your web
					browser. We use Cookies to personalize the Content that you
					see on our Website. Most web browsers can be set to disable
					the use of Cookies. However, if you disable Cookies, you may
					not be able to access functionality on our Website correctly
					or at all. We never place Personally Identifiable
					Information in Cookies.
				</p>
				<h3 className='compliance-page-heading-3'>Web Beacons</h3>
				<p>
					We may also use a technology called, web beacons, to collect
					general information about your use of our Website and your
					use of special promotions or newsletters (“Web Beacons”).
					The information we collect by Web Beacons allows us to
					statistically monitor the number of people that open our
					emails. Web Beacons are not used to track your activity
					outside of our Website. We do not link Non Personal
					Information from the Web Beacons to Personally Identifiable
					Information without your permission.
				</p>
				<h3 className='compliance-page-heading-3'>
					Automatic Information
				</h3>
				<p>
					We automatically receive information from your web browser
					or mobile device. This information includes the name of the
					Website from which you entered our Website, if any, as well
					as the name of the Website to which you’re headed when you
					leave our Website. This information also includes the IP
					address of your computer/proxy server that you use to access
					the Internet, your Internet Website provider name, web
					browser type, type of mobile device, and computer operating
					system. We use all of this information to analyze trends
					among our Users to help improve our Website.
				</p>

				<h2 className='compliance-page-heading-2'>
					How We Use Your Information
				</h2>
				<p>
					<b>Headout</b> uses the information we receive from you as
					follows:
				</p>
				<h3 className='compliance-page-heading-3'>
					Providing and Improving Our Website
				</h3>
				<p>
					<b>Headout</b> may use the Personally Identifiable
					information you provide to us along with any computer
					information we receive to provide our Website to you as well
					as to make improvements to it.
				</p>
				<h3 className='compliance-page-heading-3'>
					Communications and Email Alerts
				</h3>
				<p>
					When <b>Headout</b> communicates with you about our Website,
					we will use the email address you provided when registering
					as a Member. We may also send you Website alerts regarding
					your use of our Website. Finally, we may also send you
					emails with promotional information about <b>Headout</b>,
					unless you have opted out of receiving such information. You
					can change contact preferences at any time through your
					account. While you can opt-out of promotional messages, you
					cannot opt-out of receiving Website alerts.
				</p>
				<h3 className='compliance-page-heading-3'>
					Sharing Information with Affiliates and Other Third Parties
				</h3>
				<p>
					<b>Headout</b> does not sell, rent, or otherwise provide
					your Personally Identifiable Information to third parties
					for marketing purposes. However, we may use demographic
					information for data aggregation purposes which might be
					sold to other parties at our discretion. Any such data
					aggregation would not contain any of your Personally
					Identifiable Information. We may provide your Personally
					Identifiable Information to affiliates that provide services
					to <b>Headout</b> with regards to our Website (i.e. payment
					processors, webhosting companies, etc.); such affiliates
					will only receive information necessary to provide the
					respective services and will be bound by confidentiality
					agreements limiting the use of such information. We use the
					personal information we collect in connection with providing
					you our services to detect and prevent fraudulent activity.
					We share this information with a third-party service
					provider to assist us with this effort.
				</p>
				<h3 className='compliance-page-heading-3'>
					Community Discussion Boards
				</h3>
				<p>
					Our Website may offer the capability for Users to
					communicate with each other through online community
					discussion boards. <b>Headout</b> does not filter or monitor
					what is posted on such discussion boards. If you chose to
					post on these discussion boards, you should use care when
					exposing any Personally Identifiable Information as such
					information is not protected by our Privacy Policy nor are
					we liable should you choose to disclose Personally
					Identifiable Information through such postings.
				</p>
				<h3 className='compliance-page-heading-3'>
					Legally Required Releases of Information
				</h3>
				<p>
					<b>Headout</b> may be legally required to disclose your
					Personally Identifiable Information, if such disclosure is
					(a) required by subpoena, law, or other legal process; (b)
					necessary to assist law enforcement officials or government
					enforcement agencies; (c) necessary to investigate
					violations of or otherwise enforce our Legal Terms; (d)
					necessary to protect us from legal action or claims from
					third parties including you and/or other Members; and/or (e)
					necessary to protect the legal rights, personal/real
					property, or personal safety of <b>Headout</b>, our Users,
					employees, and affiliates.
				</p>
				<h3 className='compliance-page-heading-3'>
					Disclosures to Successors
				</h3>
				<p>
					If <b>Headout</b> is acquired or merges, in whole or in
					part, with another business that would become responsible
					for providing the Website to you, we retain the right to
					transfer your Personally Identifiable Information to the new
					business. The new business would retain the right to use
					your Personally Identifiable Information according to the
					terms of this Privacy Policy as well as to any changes to
					this Privacy Policy as instituted by the new business.
				</p>

				<h2 className='compliance-page-heading-2'>
					Protecting Your Child’s Privacy
				</h2>
				<p>
					We want to protect your Child’s privacy. Even though our
					Website is not designed for use by a Child, we realize that
					a Child may attempt to access our Website. We do not
					knowingly collect Personally Identifiable Information from a
					Child. If you are a parent or guardian and believe your
					Child is using our Website, please contact us. We may ask
					for proof of identification before we remove any information
					to prevent malicious removal of account information. If we
					discover on our own that a Child is accessing our Website,
					we will delete the information as soon as we discover it, we
					will not use the information for any purpose, and we will
					not disclose the information to third parties. You
					acknowledge that we do not verify the age of our users nor
					do we have any liability to do so. If you are a Child,
					please do not access our Website.
				</p>

				<h2 className='compliance-page-heading-2'>
					Protecting the Privacy Rights of Third Parties
				</h2>
				<p>
					We believe in everyone’s right to privacy. If any Member
					Content you upload to our Website contain the images of
					third parties (i.e. bystanders), you need to make sure you
					have permission to include them in your image. While we are
					not legally liable for the actions of our Users, we will
					remove any images for which we are notified that such images
					violate the privacy rights of others.
				</p>

				<h2 className='compliance-page-heading-2'>
					Links to Other Websites
				</h2>
				<p>
					Our Website may contain links to other websites (“Third
					Party Websites”). You agree that <b>Headout</b> has no
					control over such Third Party Websites and that such Third
					Party Websites are NOT subject to this Privacy Policy. These
					Third Party Websites may have their own privacy policies and
					other legal documents. It is your sole responsibility to
					verify the privacy policies and other legal documents of
					such Third Party Websites to see how they treat your
					personal information. You acknowledge that your use and
					access of these Websites is solely at your own risk.
				</p>

				<h2 className='compliance-page-heading-2'>Our Email Policy</h2>
				<p>
					<b>Headout</b> and our affiliates fully comply with
					international laws regarding SPAM. You can always opt out of
					receipt of further email correspondence from <b>Headout</b>{' '}
					and/or our affiliates. We agree that we will not sell, rent,
					or trade your email address to any unaffiliated third-party
					without your permission.
				</p>

				<h2 className='compliance-page-heading-2'>
					Our Security Policy
				</h2>
				<p>
					<b>Headout</b> has constructed our Website using industry
					standard encryption and authentication tools to protect your
					Personally Identifiable Information. When we collect your
					Personally Identifiable Information through our Website, we
					encrypt this information and attempt to prevent unauthorized
					access to it by using industry standard technologies, such
					as encryption software, routers and firewalls.
					Unfortunately, due to the nature of the Internet, we cannot
					completely guarantee that your Personally Identifiable
					Information is completely protected. We strongly urge you to
					protect any password you may have for our Website and to not
					share it with anyone. You should always log out of our
					Website when not in use, especially if you are sharing a
					computer or mobile device with someone else or are using a
					public computer.
				</p>

				<h2 className='compliance-page-heading-2'>
					Privacy Policy Updates
				</h2>
				<p>
					<b>Headout</b> reserves the right to modify this Privacy
					Policy at any time. You should review this Privacy Policy
					frequently. If we make material changes to this policy, we
					will notify you here, by email, or by means of a notice on
					our home page. We will also change the "Last Updated" date
					at the beginning of this Privacy Policy. Any changes we make
					to our Privacy Policy are effective as of this Last Updated
					date and replace any prior Privacy Policies.
				</p>

				<h2 className='compliance-page-heading-2'>
					Changing Your Information
				</h2>
				<p>
					You may change your email address or other Personally
					Identifiable Information at any time using the account
					management features found on our Website.
				</p>

				<h2 className='compliance-page-heading-2'>
					Questions About Our Privacy Practices or This Privacy Policy
				</h2>
				<p>
					If you have any questions about our Privacy Practices or
					this Policy, please contact us by email at
					<a className='block' href='mailto:privacy@headout.com'>
						privacy@headout.com
					</a>
				</p>

				<h2 className='compliance-page-heading-2'>
					Your California Privacy Rights
				</h2>
				<p>
					Your California Privacy Rights identifies the practices of{' '}
					<b>Headout</b> as they relate to the use and sharing of
					personal information about California residents collected
					through this website.
				</p>
				<p>
					Under the law of the State of California, California
					residents who provide personal information via a website or
					other online service, such as this website, may request and
					obtain from <b>Headout</b>, once each calendar year,
					information about the personal information <b>Headout</b>{' '}
					shared, if any, with other businesses for their own direct
					marketing uses. Where applicable, this information would
					include the categories of personal information, and the
					names and addresses of those businesses with which{' '}
					<b>Headout</b> shared personal information for the prior
					calendar year.
				</p>
				<p>
					To obtain from <b>Headout</b> the information specified by
					California law, please contact:
				</p>
				<p>
					By Mail: Headout Inc.
					<br />
					Attn: CEO
					<br />
					82 Nassau St #60351
					<br />
					New York, NY 10038
					<br />
					By E-mail: hi@headout.com
				</p>
			</div>
		);
	}
}

const mapDispatchToProps = (dispatch: any) => ({
	onMountDispatch() {
		dispatch(changePage(PAGE_TYPE.PRIVACY_POLICY));
	},
});

const getTitle = () => 'Privacy Policy';

const getCanonicalUrl = () => `${getBaseUrl()}/privacy-policy`;

const isNoIndex = () => false;

const connectPrivacyPolicyPage = connect(null, mapDispatchToProps);

const createPrivacyPolicyPage = (comp: any) => connectPrivacyPolicyPage(comp);

const PrivacyPolicyPage = createPrivacyPolicyPage(PrivacyPolicyElements);

PrivacyPolicyPage.getTitle = getTitle;

PrivacyPolicyPage.getCanonicalUrl = getCanonicalUrl;

PrivacyPolicyPage.isNoIndex = isNoIndex;

export default PrivacyPolicyPage;
