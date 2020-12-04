import * as PaymentUtils from 'Utils/paymentUtils';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import redirectToLandingPage from '../../../../src/html/redirect3DS';

export default function handler(req, res) {
    const {
      query: { piid },
    } = req
    const sessionId = req.query['cko-session-id'];
    PaymentUtils.confirmPayment(piid, sessionId);
    res.send(
      redirectToLandingPage(
        getBookingFlowUrl({
          stage: BOOKING_FLOW_STAGE.CONFIRMATION,
          key: piid,
          trackConversion: true,
        }),
      ),
    );
  }