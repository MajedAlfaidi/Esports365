
using Esports365.Models;
using Microsoft.EntityFrameworkCore;

namespace Esports365.Data
{
    public static class SeedData
    {
        public static async Task InitializeAsync(AppDbContext context)
        {
            if (!await context.Games.AnyAsync())
            {
                context.Games.AddRange(
                    new Game { Name = "VALORANT" },
                    new Game { Name = "Rocket League" },
                    new Game { Name = "Counter-Strike 2" }
                );

                await context.SaveChangesAsync();
            }

            if (!await context.Teams.AnyAsync())
            {
                var games = await context.Games.ToDictionaryAsync(g => g.Name, g => g.Id);

                context.Teams.AddRange(
                    new Team { Name = "Falcon Core", GameId = games["VALORANT"] },
                    new Team { Name = "Nova Pulse", GameId = games["VALORANT"] },
                    new Team { Name = "Apex Titans", GameId = games["VALORANT"] },

                    new Team { Name = "Orbit GG", GameId = games["Rocket League"] },
                    new Team { Name = "Cyber Lions", GameId = games["Rocket League"] },
                    new Team { Name = "Falcon Core", GameId = games["Rocket League"] },

                    new Team { Name = "Apex Titans", GameId = games["Counter-Strike 2"] },
                    new Team { Name = "Team Horizon", GameId = games["Counter-Strike 2"] },
                    new Team { Name = "Cyber Lions", GameId = games["Counter-Strike 2"] }
                );

                await context.SaveChangesAsync();
            }
        }
    }
}
