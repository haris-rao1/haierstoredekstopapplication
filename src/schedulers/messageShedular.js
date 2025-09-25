// import cron from "node-cron";
// import Stock from "../models/stock.js";
// import { sendWhatsAppNotification } from "../utils/whatsappNotifications.js";
// import twilio from "twilio";
// import dotenv from "dotenv";

// dotenv.config();

// const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);


// cron.schedule('0 7 * * *', async () => { // Runs every day at 7 AM
//     try {
//         const lowStockItems = await Stock.find({ 
//             $expr: { 
//                 $lte: ["$quantity", { $ifNull: ["$reorderLevel", 10] }]
//             }
//         });
//         if (!lowStockItems.length) {
//              await client.messages.create({
//       body: `⚠️ Stock Alert By SoftLogic Lab!All Stocks are Full.`,
//       from: "whatsapp:+14155238886", // Twilio sandbox number
//       to: "whatsapp:+923438856701" // Your registered WhatsApp number
//     });
//             return
//         };
//         // Send WhatsApp notification for each low-stock item
//         for (const item of lowStockItems) {
//             await sendWhatsAppNotification(item.productName, item.quantity);
//         }
//     } catch (error) {
//     }
// }, {
//   timezone: "Asia/Karachi" // or your desired timezone
// });