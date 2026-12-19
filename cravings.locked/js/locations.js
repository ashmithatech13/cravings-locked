/**
 * CRAVINGS LOCKED – Complete District Coverage for Tamil Nadu (38) & Kerala (14)
 */

export const STATES_DATA = {
  'Tamil Nadu': [
    { district: 'Ariyalur', cities: ['Ariyalur', 'Jayankondam', 'Sendurai'] },
    { district: 'Chengalpattu', cities: ['Chengalpattu', 'Mahabalipuram', 'Tambaram'] },
    { district: 'Chennai', cities: ['Chennai', 'T. Nagar', 'Besant Nagar', 'Anna Nagar', 'Mylapore'] },
    { district: 'Coimbatore', cities: ['Coimbatore', 'RS Puram', 'Gandhipuram', 'Pollachi', 'Valparai'] },
    { district: 'Cuddalore', cities: ['Cuddalore', 'Chidambaram', 'Neyveli'] },
    { district: 'Dharmapuri', cities: ['Dharmapuri', 'Hogenakkal', 'Harur'] },
    { district: 'Dindigul', cities: ['Dindigul', 'Kodaikanal', 'Palani'] },
    { district: 'Erode', cities: ['Erode', 'Gobichettipalayam', 'Bhavani'] },
    { district: 'Kallakurichi', cities: ['Kallakurichi', 'Ulundurpet', 'Sankarapuram'] },
    { district: 'Kancheepuram', cities: ['Kancheepuram', 'Sriperumbudur', 'Walajabad'] },
    { district: 'Kanyakumari', cities: ['Kanyakumari', 'Nagercoil', 'Marthandam', 'Vattakottai'] },
    { district: 'Karur', cities: ['Karur', 'Kulithalai', 'Aravakurichi'] },
    { district: 'Krishnagiri', cities: ['Krishnagiri', 'Hosur', 'Denkanikottai'] },
    { district: 'Madurai', cities: ['Madurai', 'Thiruparankundram', 'Melur'] },
    { district: 'Mayiladuthurai', cities: ['Mayiladuthurai', 'Sirkazhi', 'Poompuhar'] },
    { district: 'Nagapattinam', cities: ['Nagapattinam', 'Velankanni', 'Vedaranyam'] },
    { district: 'Namakkal', cities: ['Namakkal', 'Kolli Hills', 'Rasipuram'] },
    { district: 'Nilgiris', cities: ['Ooty', 'Coonoor', 'Kotagiri'] },
    { district: 'Perambalur', cities: ['Perambalur', 'Veppanthattai'] },
    { district: 'Pudukkottai', cities: ['Pudukkottai', 'Aranthangi', 'Sittannavasal'] },
    { district: 'Ramanathapuram', cities: ['Ramanathapuram', 'Rameswaram', 'Dhanushkodi'] },
    { district: 'Ranipet', cities: ['Ranipet', 'Arcot', 'Walajah'] },
    { district: 'Salem', cities: ['Salem', 'Yercaud', 'Mettur'] },
    { district: 'Sivaganga', cities: ['Sivaganga', 'Karaikudi', 'Devakottai'] },
    { district: 'Tenkasi', cities: ['Tenkasi', 'Courtallam', 'Sankarankovil'] },
    { district: 'Thanjavur', cities: ['Thanjavur', 'Kumbakonam', 'Pattukkottai'] },
    { district: 'Theni', cities: ['Theni', 'Bodinayakanur', 'Megamalai'] },
    { district: 'Thoothukudi', cities: ['Thoothukudi', 'Tiruchendur', 'Kovilpatti'] },
    { district: 'Tiruchirappalli', cities: ['Tiruchirappalli', 'Srirangam', 'Thuraiyur'] },
    { district: 'Tirunelveli', cities: ['Tirunelveli', 'Palayamkottai', 'Manimuthar'] },
    { district: 'Tirupathur', cities: ['Tirupathur', 'Yelagiri', 'Vaniyambadi'] },
    { district: 'Tiruppur', cities: ['Tiruppur', 'Avinashi', 'Udumalaipettai'] },
    { district: 'Tiruvallur', cities: ['Tiruvallur', 'Avadi', 'Pulicat'] },
    { district: 'Tiruvannamalai', cities: ['Tiruvannamalai', 'Arani', 'Polur'] },
    { district: 'Tiruvarur', cities: ['Tiruvarur', 'Mannargudi', 'Thiruthuraipoondi'] },
    { district: 'Vellore', cities: ['Vellore', 'Katpadi', 'Gudiyatham'] },
    { district: 'Viluppuram', cities: ['Viluppuram', 'Tindivanam', 'Gingee'] },
    { district: 'Virudhunagar', cities: ['Virudhunagar', 'Sivakasi', 'Rajapalayam'] },
  ],
  Kerala: [
    { district: 'Alappuzha', cities: ['Alappuzha', 'Marari', 'Kuttanad'] },
    { district: 'Ernakulam', cities: ['Kochi', 'Fort Kochi', 'Edappally', 'Marine Drive'] },
    { district: 'Idukki', cities: ['Munnar', 'Thekkady', 'Vagamon'] },
    { district: 'Kannur', cities: ['Kannur', 'Muzhappilangad', 'Thalassery'] },
    { district: 'Kasaragod', cities: ['Kasaragod', 'Bekal', 'Kanhangad'] },
    { district: 'Kollam', cities: ['Kollam', 'Varkala North', 'Ashtamudi'] },
    { district: 'Kottayam', cities: ['Kottayam', 'Kumarakom', 'Pala'] },
    { district: 'Kozhikode', cities: ['Kozhikode', 'Kappad', 'Beypore'] },
    { district: 'Malappuram', cities: ['Malappuram', 'Nilambur', 'Tirur'] },
    { district: 'Palakkad', cities: ['Palakkad', 'Silent Valley', 'Malampuzha'] },
    { district: 'Pathanamthitta', cities: ['Pathanamthitta', 'Adavi', 'Gavi'] },
    { district: 'Thiruvananthapuram', cities: ['Thiruvananthapuram', 'Kovalam', 'Varkala', 'Ponmudi'] },
    { district: 'Thrissur', cities: ['Thrissur', 'Athirappilly', 'Guruvayur'] },
    { district: 'Wayanad', cities: ['Kalpetta', 'Sulthan Bathery', 'Vythiri'] },
  ],
};

export function getDistrictsByState(state) {
  if (!state || !STATES_DATA[state]) {
    return getAllDistricts();
  }
  return STATES_DATA[state].map((item) => ({ state, ...item }));
}

export function getAllDistricts() {
  return Object.entries(STATES_DATA).flatMap(([state, list]) =>
    list.map((item) => ({ state, ...item }))
  );
}

export function populateDistrictSelect(selectEl, state = '', searchQuery = '') {
  if (!selectEl) return;
  const query = searchQuery.trim().toLowerCase();
  const list = getDistrictsByState(state).filter((item) => {
    if (!query) return true;
    return (
      item.district.toLowerCase().includes(query) ||
      item.cities.some((c) => c.toLowerCase().includes(query))
    );
  });

  const previous = selectEl.value;
  selectEl.innerHTML = '<option value="">All Districts</option>';

  list.forEach((item) => {
    const option = document.createElement('option');
    option.value = item.district;
    option.textContent = state ? `${item.district} (${item.cities[0]})` : `${item.district}, ${item.state}`;
    selectEl.appendChild(option);
  });

  if (list.some((item) => item.district === previous)) {
    selectEl.value = previous;
  }
}
