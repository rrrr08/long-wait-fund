// Synthetic demo animals. No real listings.
window.DEMO_PETS = [
 ['Kopi',1,48,1,307,2,1,1,1,1,0,1,1,'Kopi was found near a coffee shop. He is calm, walks well on a lead and likes to nap by the door.'],
 ['Mimi',2,2,2,266,1,1,0,1,0,0,4,1,'Playful kitten, eats well and already uses the litter box.'],
 ['Bruno',1,72,1,307,3,1,1,1,1,0,2,1,'Older guard dog whose owner moved away. Gentle with people he knows.'],
 ['Tompok',2,30,1,266,2,1,1,1,1,0,3,2,'Tompok is an indoor cat who gets along with other cats.'],
 ['Luna',1,3,2,307,2,1,1,1,0,0,5,1,'Sweet puppy rescued from a drain with her sisters. Dewormed and ready for a home with a garden.'],
 ['Oyen',2,14,1,266,2,1,-1,-1,0,0,1,1,'Orange boy. Very hungry, very friendly.'],
 ['Bella',1,24,2,307,2,2,1,1,1,0,3,1,'Bella has been at the shelter for a while. She is shy at first but follows you everywhere once she trusts you.'],
 ['Si Kembar',2,1,2,266,1,2,0,0,0,0,6,2,'Two sisters who sleep curled up together. We would love them to stay together.'],
 ['Rocky',1,60,1,307,2,1,1,1,1,0,1,1,'Rocky lost sight in one eye. He still loves walks.',2],
 ['Putih',2,8,2,265,2,2,1,1,1,50,7,1,'Soft white cat, vaccinated and spayed, loves window seats.'],
 ['Hitam',1,36,2,307,2,1,1,1,1,0,2,1,'Black dogs are often passed over. Hitam is quiet, house trained and good with children.'],
 ['Coco',1,5,2,307,2,2,1,1,0,0,4,1,'Energetic and quick to learn. Knows sit and paw.'],
 ['Belang',2,54,1,265,2,1,1,1,1,0,1,1,'Senior cat looking for a calm lap.'],
 ['Max',1,18,1,307,3,1,1,1,0,100,2,1,'Large and strong, needs someone who has had dogs before.'],
 ['Nana',2,4,2,266,1,1,1,1,0,0,3,1,'Curious kitten who chases everything that moves.']
].map((r, i) => ({ id: 'demo' + String(i).padStart(2, '0'), name: r[0], type: r[1], age: r[2], gender: r[3], breed: r[4], size: r[5], fur: r[6], vaccinated: r[7], dewormed: r[8], sterilized: r[9], fee: r[10], photos: r[11], quantity: r[0] === 'Si Kembar' ? 2 : 1, colors: r[12], story: r[13], health: r[14] || 1, crossbreed: false, daily: r[1] === 2 ? 4 : 6, raised: 0 }));
