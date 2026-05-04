-- Insert games with descriptions
INSERT INTO games (name, description) VALUES 
(
    'GTA V',
    'Grand Theft Auto V is an open-world action-adventure game set in Los Santos. Players can explore a vast city, complete missions, and engage in various activities. The game features stunning graphics and immersive gameplay. It supports both single-player and multiplayer modes. GTA V is known for its freedom and realistic environment.'
),
(
    'Cyberpunk 2077',
    'Cyberpunk 2077 is a futuristic RPG set in Night City. Players take on the role of V, a mercenary navigating a world of cybernetic enhancements. The game features deep storytelling and character customization. It offers an open-world experience with multiple endings. Cyberpunk delivers a visually rich sci-fi environment.'
),
(
    'Valorant',
    'Valorant is a tactical 5v5 first-person shooter developed by Riot Games. Players choose from unique agents with special abilities and compete in strategic team-based matches. The game combines precise gunplay with tactical abilities. Valorant features competitive ranked gameplay and regular updates. It has become one of the most popular tactical shooters.'
),
(
    'Fortnite',
    'Fortnite is a battle royale game that combines building mechanics with intense combat. Players drop onto an island and fight to be the last one standing. The game features colorful graphics and frequent seasonal updates. Fortnite supports cross-platform play and has a massive player base. Its unique building system sets it apart from other battle royale games.'
),
(
    'Call of Duty Warzone',
    'Call of Duty Warzone is a free-to-play battle royale game featuring realistic military combat. Players engage in large-scale battles with up to 150 participants. The game offers multiple game modes and stunning graphics. Warzone features realistic weapons and tactical gameplay mechanics. It maintains the classic Call of Duty feel in a battle royale format.'
),
(
    'PUBG',
    'PUBG: BATTLEGROUNDS is the game that popularized the battle royale genre. Players parachute onto an island and scavenge for weapons and equipment. The game features realistic gun mechanics and tactical gameplay. PUBG offers multiple maps with different environments. It provides a more realistic and slower-paced battle royale experience.'
)
ON CONFLICT (name) DO NOTHING;
