
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;

namespace Esports365.Pages
{
    public class ChooseTeamModel : PageModel
    {
        [BindProperty]
        public string Game { get; set; } = string.Empty;

        [BindProperty]
        public string Team { get; set; } = string.Empty;

        public string? Message { get; set; }

        public void OnGet()
        {
        }

        public void OnPost()
        {
            if (string.IsNullOrWhiteSpace(Game) ||
                string.IsNullOrWhiteSpace(Team))
            {
                Message = "Please select a game and a team.";
                return;
            }

            Message = $"Your favorite team is {Team} in {Game}.";
        }
    }
}
