# Duet | Karaoke and party rentals

Duet runs independently of the Next.js app at the repository root. Start in the `duet` directory for all commands below.

## Public demo

Run `node build-demo.mjs` to generate `dist/index.html` using sample data. Publish only the contents of `duet/dist`. The demo runs in the browser and resets on refresh. Keep customer records, server files and backups off public hosting.

For the local admin app, run `node server.mjs` or use the Windows launcher below.

## First run

1. Keep the whole KaraokeRentals folder together. This version uses Node.js 22.23.5 and its built-in SQLite database. It needs no npm install or third-party service.
2. On the host PC, double-click **Start Duet.cmd** and open [Duet on this computer](http://127.0.0.1:4173). If the server is already running, just open the link.
3. Try the sample calendar. It is a disposable demo. Changes in Demo disappear on reload. Never enter customer information in Demo.
4. Choose **Set up accounts** on the PC. Use different passwords of at least ten characters for Owner and Dad. Save them securely. There is no email password reset. The app signs you in as Owner. Each login lasts 12 hours or until that server restarts.
5. Start empty or choose the sample inventory. Setup never copies demo reservations or payments. Set your actual name, town, preparation time and inventory under **Settings** before taking bookings.

## Use two phones

Run **Start Wi-Fi.cmd** on the same PC, only on your own trusted private network. It can run alongside the desktop server. Both use the same database. If Windows asks for firewall access, use the private network only.

On each phone, connect to the same Wi-Fi and open the address printed after “Phone” in the window. Select the address belonging to the Wi-Fi adapter if more than one appears. Sign in separately as Owner and Dad. Bookmark that address or add it to the home screen. The network address can change when your router reconnects.

Keep the computer awake and the Wi-Fi window open. Press Ctrl+C in that window to turn off phone access. The phone connection uses local HTTP and is unencrypted. Only use a network whose connected devices you trust. Do not expose the server to the internet. Outside access would need separate secure hosting.

## Navigate the modules

On a phone or small tablet, tap the menu icon at the top left to open the sidebar. The five bottom shortcuts remain available. On wider screens the sidebar stays visible.

- **Rentals** opens Availability, Dispatch and Quote.
- **Records → Customers** opens the customer directory. Choose a profile to review that renter’s history or start a repeat booking.
- **Records → Rental history** lists bookings across customers. Filter by rental start month and booking status, or search by name, booking number, phone, address or equipment. Tap a row for booking details.
- **Records → Receipts** lists payments, refunds, security deposits and deposit refunds. Search by receipt ID, booking number, customer or reference and filter by transaction month or type. Tap a row to preview, print or save a PDF.
- **Business** opens Money and Settings.

## Take a reservation

- **Availability** shows the selected week. Tap the month to jump to another day. Select an item and set start and end times. The timeline covers 8 am to midnight. Availability counts use the entire selected period. Unit rows show capacity and can be reassigned as bookings change. They do not track serial numbers.
- **Quote this time** carries that item and time into Quick Quote. Adjust quantities directly or with the buttons. The running total opens the price breakdown. Enter delivery, discount and preparation time as needed.
- **Quick Quote** rounds partial blocks up and uses the least expensive single eligible rate per line. A 24-hour rate means 24 elapsed hours. Overnight pricing is eligible only when a rental starts at or after its cutoff and ends by its cutoff on the next date. Times are Philippine local time. Charges are in Philippine pesos.
- Automatic bundles apply the highest saving per matching bundle first. For overlapping packages this may not be the cheapest possible combination. Switch off automatic savings and choose explicit bundles to control the combination. Bundles draw down component inventory. Setup and turnaround block stock without adding billable time.
- **Save draft** holds no stock. **Confirm booking** reserves the available stock without requiring payment. Reopen drafts in **Dispatch → All bookings**. Edits reuse the booking's original catalog and rates, then reset the packing list. An item added later requires a new booking.
- **Dispatch** opens deliveries and pickups. Check the packing list, choose **Review handoff**, note any existing damage, then mark the equipment sent out. A late outstanding rental can block later bookings until returned.
- **Money** shows payments, expenses and analysis by month. **Balances** shows outstanding balances and pending refunds across all dates. Duet records transactions manually and does not process payments.
- Record money in the booking detail. Use a refund entry to reverse a payment. Cancelling a booking releases stock and preserves history. Record refunds separately.

## Customer profiles and rental history

- Go to **Dispatch → Customers** to find a renter by name, phone, address or profile number. Add customers directly or save a booking to create a new profile. Use **Find customer** in Quick Quote for a returning renter. Similar contact details trigger a reminder. Duet never merges customers automatically.
- Open a profile to edit its phone number, default delivery address, pin and private notes. Choose **New booking** to fill in the saved contact details. Profile updates affect future bookings. A different address on one booking does not replace the saved default.
- Filter rental history by status, or open any entry to view equipment, payments, deposit activity and receipts. Completed rentals count returned bookings. Net rent paid includes payments less refunds. Unpaid rent, refund amounts and deposits are displayed separately. Drafts contribute no money.
- When upgrading, older bookings each start with a separate profile. To group rentals after verifying the customer, open the booking, choose **Change profile**, select the correct person and confirm. This moves its history without changing the original booking details or receipts. The previous profile remains available. Both administrators can manage profiles.
- Try **Dispatch → Customers → Ana Reyes** in the demo to see a returning renter.

## Print a payment receipt

1. Record the payment, refund or security deposit in its booking. Use **Reference on receipt** for information the customer may see. Use **Private notes** for internal details.
2. In the booking, tap a transaction under **Receipts**. For a rental payment or refund, you can also tap the printer in **Money → Payments**. Choose the renter copy, provider copy or both, then **Print / PDF**. Signatures stay on paper.
3. Receipt numbers beginning with P identify rental payments and refunds. D identifies an individual security deposit collection or refund for a booking. Each new transaction captures the business and renter names, dates, method, amount, reference and balance at that time. Later payments, refunds and booking changes leave the receipt intact.
4. Earlier records without a saved snapshot show the original transaction amount and date with current names. No historical balance is estimated. The receipts are payment acknowledgments only, not tax invoices. Demo copies are marked as samples.

## Delivery directions

Enter the delivery address in Quick Quote. For a more precise destination, paste optional decimal coordinates in latitude, longitude order. For example, use `14.56, 121.12`. Confirm the address and pin with the renter. Changing the address clears an existing pin. Use **Edit location** inside an open booking to change the destination without resetting packing progress.

Choose **Google Maps** inside a booking to open driving directions. The link contains the pin when present, otherwise the address. Only open it if you intend to share the destination with Google. Review the destination before driving. Duet does not fetch a route or track a phone's location. The agreement shows the delivery address. Issue a fresh copy if the agreed venue changes.

## Refundable security deposits

- Quick Quote has an optional agreed deposit amount. Leave it at zero if there is no preset amount. A positive amount caps the deposit held at one time. Confirmation never requires payment.
- In a confirmed or dispatched booking, use **Collect deposit** to record money received. Use **Record payment** for rental down payments. A deposit is separate from rent, payment reminders, expenses and cash profit.
- **Refund deposit** records a full or partial return of the money. Duet does not move funds. No damage charge is deducted automatically. The refund cannot exceed the amount held.
- **Money → Balances → Security deposits** shows money held across all dates. Download the separate CSV for every collection and refund. Completed and cancelled bookings with money still held also appear under **Dispatch → Follow-ups**. Open the booking and expand **Deposit history** for the admin, method, timestamp and notes.
- The printed agreement lists agreed and currently held deposit figures separately from rent when applicable. Reprint it when figures change. Demo booking #4 has a sample ₱500 deposit to review.

## Maintenance history

In **Settings → Maintenance**, select the equipment and choose **Log maintenance**. A routine check leaves availability unchanged. Sending units for repair reduces stock until you choose **Finish repair**. Check Dispatch for affected bookings. The log tracks quantities per equipment type. Use notes for individual tags or serial numbers.

If you enter a cost, Duet creates a single Repairs expense for today and links it to the log. Use zero if already recorded. Correct or void costs from Money. For damaged returns, use **Dispatch → Follow-ups** to release the affected units. Those reports and resolutions also appear in maintenance history, so do not mark the same units under repair again. Earlier manual adjustments have no detailed history before this update.

## Track spending and cash profit

1. In **Money → Add expense**, enter the amount paid in pesos, category, date and payment method. Include a supplier or receipt number if useful. Choose a booking for direct costs such as a delivery. Leave general expenses like storage separate. You can also add expenses inside a booking.
2. In **Money → Expenses**, select a month and optionally filter by category. Open an expense to correct it or void it with a reason. A correction replaces the original amount and date in reports. A void removes the cost from reports while retaining its history. Both admins can see the entries. Costs are private and never added to the renter's bill, message or printed agreement.
3. In **Money → Analysis**, cash profit equals payments received minus refunds and expenses paid that month. This includes down payments when received, even for future bookings. Pending amounts are excluded until paid. Margin is cash profit divided by net collections after refunds, only when net collections are positive. Tap a category to see the expenses or a month to review its details.
4. For example, ₱500 paid on a ₱1,500 booking with ₱200 in fuel gives ₱300 cash profit and ₱1,000 outstanding. If the customer pays the remaining amount next month, that payment goes into next month's collections. Booking value uses rental start dates and is shown separately.
5. This is a cash summary of the entries you record. Equipment purchases count in full when paid. Duet does not calculate depreciation, tax or the value of unpaid work. A booking's collected amount less direct costs spans all dates and excludes shared expenses. Record each cost once. A repair or inventory hold alone creates no expense.
6. The export button in Payments, Expenses or Analysis downloads that report as CSV for the selected month. Expense exports respect the category filter and exclude voids. Treat downloads as private business information.

## Check returns and follow up

1. At pickup, tick each line you have inspected, including missing items. If a customer is still using part of the rental, leave the booking open until final pickup.
2. Choose **Review return**. Compare the handoff notes, then enter quantities damaged or missing per item. For a missing accessory such as a microphone, mark the affected set and identify the accessory in the notes. Count each set only once. Keep both fields at zero for good items.
3. Enter a description for any issue and choose **Complete return**. The booking closes and affected units are held back from availability, including bundles. Do not add these to the manual repair count in Settings. Condition notes are private. Write the condition on both paper agreements and have both parties initial each entry.
4. In **Dispatch → Follow-ups → Equipment on hold**, open the booking and choose **Update stock**. Release repaired or recovered units in any quantity up to the open count. To write off units permanently, choose **Remove from inventory**, provide a reason and confirm. Both actions are logged. Neither changes the customer's bill.
5. Follow-ups also lists late deliveries and pickups, upcoming stock conflicts, pending refunds and balances for rentals already started or returned. Open a booking to take action. **Payment reminder** creates an editable message you can copy into a chat. It never sends automatically. Future unpaid reservations are visible in **Money → Balances**.

For a sample repair, open Lia Garcia’s booking under **Follow-ups**. Resetting the demo restores its original sample data. When updating an existing installation, restart the desktop and Wi-Fi servers and refresh both phones before using the new return forms. Keep the existing data folder.

## Print the customer's reservation agreement

In **Dispatch → All bookings**, open a confirmed booking, a rental already out or a returned rental. Choose **Print agreement**. Drafts and cancellations cannot be used as proof of a confirmed reservation.

1. Verify the business name, renter, dates, contact, equipment and balance. The form uses the current saved details and excludes internal notes. If the business name is still Duet, replace it in Settings before printing for customers.
2. Select both copies, renter copy or provider copy. Choose **Print / PDF**, then print or use the browser's Save as PDF option. For two copies, print single-sided with one set and sign both. Disable browser headers and footers if offered.
3. The renter and provider sign over their printed names and date both copies. At handoff and return, record condition and have both parties initial the entries. Keep signed copies securely. Reprinting generates a new unsigned document with the latest figures. Duet does not capture or store signatures.
4. For damage or loss, document the condition and costs and review the evidence with the customer. The form does not add automatic charges. Have a Philippine lawyer review the template before relying on it for real rentals.

The public demo prints sample documents only. Use fictional information there.

## Keep records safe

The live files are stored under the data subfolder beside server.mjs. Restrict access to that folder. Do not share or sync it while the app is running. The SQLite file includes account hashes and customer details.

A daily snapshot is taken on server startup or hourly checks after account setup, once per local day. Snapshots are named backup-YYYY-MM-DD.sqlite. They are on the same disk. Copy completed snapshots to secure separate storage regularly and manage retention. The ZIP distributed with the app contains no records.

To restore, stop both servers, preserve the existing data folder as a separate copy, and create a fresh data folder. Copy the chosen snapshot there as duet.sqlite. Start Duet and confirm the expected bookings before opening phone access. A snapshot restores accounts and passwords as of that date.

## Tests

Run `node --test` in this folder. Automated checks use a separate temporary database. The fonts and Lucide icons are bundled under public with their license notices.
