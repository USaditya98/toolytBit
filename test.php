<?php

// Test file with various issues to test the analyzer

// Hardcoded secrets
$apiKey = "sk-1234567890abcdef";
$password = "admin123";
$secret = "my-secret-key-12345";

// Hardcoded URLs
$apiUrl = "https://api.example.com/v1";
$webhookUrl = "https://webhook.site/abc123";

// Debug statements
var_dump($data);
dd($user);
print_r($array);

// Deprecated functions
mysql_connect("localhost", "user", "pass");
ereg("pattern", $string);
split(",", $csv);

// Undefined variables
echo $undefinedVar;
$result = $anotherUndefinedVar + 1;

// SQL injection vulnerability
$query = "SELECT * FROM users WHERE id = " . $_GET['id'];

// XSS vulnerability
echo $_POST['user_input'];

// Proper variable declarations
$properVar = "test";
$anotherVar = 123;

// Function with parameters
function testFunction($param1, $param2) {
    return $param1 + $param2;
}

// Laravel-specific code
class UserController extends Controller {
    public function index() {
        $users = User::all();
        return view('users.index', compact('users'));
    }

    // Complex query example
    public function complexQuery() {
        $results = User::where('status', 'active')
            ->whereIn('role', ['admin', 'moderator'])
            ->whereBetween('created_at', [$startDate, $endDate])
            ->join('profiles', 'users.id', '=', 'profiles.user_id')
            ->leftJoin('permissions', 'users.id', '=', 'permissions.user_id')
            ->with(['posts', 'comments'])
            ->withCount('posts')
            ->groupBy('users.id')
            ->having('posts_count', '>', 5)
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();
        
        return $results;
    }

    // N+1 query problem example
    public function nPlusOneProblem() {
        $users = User::all();
        foreach ($users as $user) {
            $user->posts; // This will cause N+1 queries
        }
        return $users;
    }

    // Raw SQL complexity
    public function rawSqlComplexity() {
        $results = DB::select(DB::raw("
            SELECT u.*, p.name as profile_name, 
                   COUNT(posts.id) as post_count,
                   AVG(posts.rating) as avg_rating
            FROM users u
            LEFT JOIN profiles p ON u.id = p.user_id
            LEFT JOIN posts ON u.id = posts.user_id
            WHERE u.status = 'active'
            AND u.created_at BETWEEN ? AND ?
            GROUP BY u.id
            HAVING post_count > 5
            ORDER BY avg_rating DESC
        "), [$startDate, $endDate]);
        
        return $results;
    }
    
}

// Comments for density testing
// This is a comment
// Another comment
// Yet another comment

/**
 * PHPDoc comment
 * @param string $name
 * @return string
 */
function greet($name) {
    return "Hello, " . $name;
}

// More comments to increase density
// Comment 1
// Comment 2
// Comment 3
// Comment 4
// Comment 5

?>