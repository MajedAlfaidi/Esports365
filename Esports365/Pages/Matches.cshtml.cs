
using Esports365.Data;
using Esports365.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.EntityFrameworkCore;

namespace Esports365.Pages
{
    public class MatchesModel : PageModel
    {
        private readonly AppDbContext _context;

        public MatchesModel(AppDbContext context)
        {
            _context = context;
        }

        public IList<Match> Matches { get; set; } = new List<Match>();

        public IList<Game> Games { get; set; } = new List<Game>();

        [BindProperty(SupportsGet = true)]
        public string? Query { get; set; }

        public async Task OnGetAsync()
        {
            Games = await _context.Games
                .OrderBy(g => g.Name)
                .ToListAsync();

            var matchesQuery = _context.Matches
                .Include(m => m.Game)
                .Include(m => m.TeamA)
                .Include(m => m.TeamB)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(Query))
            {
                var searchTerm = Query.Trim();

                matchesQuery = matchesQuery.Where(m =>
                    (m.Game != null && m.Game.Name.Contains(searchTerm)) ||
                    (m.TeamA != null && m.TeamA.Name.Contains(searchTerm)) ||
                    (m.TeamB != null && m.TeamB.Name.Contains(searchTerm)) ||
                    m.Platform.Contains(searchTerm));
            }

            Matches = await matchesQuery
                .OrderBy(m => m.MatchDate)
                .ToListAsync();
        }
    }
}
