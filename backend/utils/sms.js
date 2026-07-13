export async function sendSMS(toMobile, message) {
console.log(`📨 [SMS] to ${toMobile}: ${message}`);
return true;
}