// import winston from 'winston';
// import morgan from 'morgan';
// import KeyUtils from 'Utils/keyUtils';
// import winstonStream from 'winston-papertrail';
//
// const winstonPapertrail = winstonStream.Papertrail;
// class PaperTrail {
// 	static config = KeyUtils.getPaperTrailConfig();
//
// 	static winstonPapertrailInstance = new winstonPapertrail({
// 		host: PaperTrail.config.PAPER_TRAIL_HOST,
// 		port: PaperTrail.config.PAPER_TRAIL_PORT,
// 	});
//
// 	static logger = new winston.Logger({
// 		transports: [
// 			PaperTrail.winstonPapertrailInstance,
// 			new winston.transports.Console({
// 				level: 'debug',
// 				handleExceptions: true,
// 				json: false,
// 				colorize: true,
// 			}),
// 		],
// 		exitOnError: false,
// 	});
//
// 	static logRequest = () => {
// 		// Custom stream for logging message to papertrail
// 		const loggerStream = {
// 			write: (message, _encoding) => {
// 				PaperTrail.logger.info(message);
// 			},
// 		};
//
// 		const customAPILogFormat =
// 			'[EXPRESS REQUEST FAILED] [:status] [:method] [:date[clf]] url - :url - :response-time ms';
// 		return morgan(customAPILogFormat, {
// 			skip: (req, res) => res.statusCode < 400,
// 			stream: loggerStream,
// 		});
// 	};
//
// 	static logAPIRequest = message => {
// 		PaperTrail.logger.info(message);
// 	};
// }
//
// export default PaperTrail;
