# FairSplit Ride — Viva Questions & Answers

**Q1. What problem does FairSplit Ride solve?**  
Normal ride-sharing apps often split fares equally (50/50) even when one passenger travels 12 km and the other travels 8 km, and rarely enforce explicit Female-to-Female matching controls. FairSplit Ride splits fares strictly by individual distance travelled and prioritizes safety via consent-based gender preferences.

**Q2. What is the exact Fare Splitting formula used in this project?**  
`Individual Fare = (Individual Distance / Total Passenger Distance) × Total Ride Fare`.  
For example, if Passenger A travels 12 km and Passenger B travels 8 km (total passenger distance = 20 km) and the total ride fare is ₹200, Passenger A pays `(12/20) × 200 = ₹120` and Passenger B pays `(8/20) × 200 = ₹80`.

**Q3. How does your Ride Matching algorithm avoid wrong matches?**  
It does NOT match solely by pickup location. It calculates:
1. **Direction Cosine** between route vectors (rejecting opposite-direction trips even from the same pickup).
2. **Pickup/Corridor Proximity** (`<= 4.5 km`).
3. **Detour Limit** (`<= 5.5 km` and `<= 35%` of the longer trip).
4. **Seat Availability** and **Mutual Gender Preference**.

**Q4. How do you ensure Female Passenger safety in matching?**  
Female passengers default to **F-F (Female-to-Female)**, which strictly filters only verified female co-passengers. **F-M (Female-to-Male)** is only used if the female passenger manually opts in. The system never automatically changes a female user's preference. Phone numbers are hidden from co-passengers by default.

**Q5. What happens if no compatible ride partner is found?**  
The system displays *"No compatible ride partner found."* and immediately offers an **Individual Ride** booking option with the full solo fare estimate so the passenger is never stuck waiting.

**Q6. Why did you use Leaflet + OpenStreetMap and SQLite (`node:sqlite`)?**  
Leaflet with OpenStreetMap requires no paid Google Maps API key while still providing real interactive maps, custom markers, and route overlays. SQLite (`node:sqlite`, built into Node.js v26) provides real ACID SQL persistence locally without needing a separate MongoDB server installation.

**Q7. Are live GPS tracking and real payment gateways connected?**  
No—and the UI explicitly labels **Simulated Route Matching**, **Simulated Ride Progress**, and the **₹10/km Demonstration Fare Model** so academic evaluators see an honest, transparent prototype.
