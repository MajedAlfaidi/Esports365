
namespace Esports365.Models
{
    public class Match
    {
        public int Id { get; set; }

        public int GameId { get; set; }

        public int TeamAId { get; set; }

        public int TeamBId { get; set; }

        public DateTime MatchDate { get; set; }

        public string Time { get; set; } = string.Empty;

        public string Platform { get; set; } = string.Empty;

        public string Status { get; set; } = "upcoming";

        public string? Score { get; set; }

        public Game? Game { get; set; }

        public Team? TeamA { get; set; }

        public Team? TeamB { get; set; }
    }
}
