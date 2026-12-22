<?php

class SpaghettiController
{
    public function handle($action, $val, $req)
    {
        global $appSession;
        $db = new MySqlClient();
        $zip = $req->customer->profile->address->zip;
        $sql = "SELECT * FROM orders WHERE active = 1";
        $db->query($sql);
        switch ($action) {
            case 'a': return $val + 11;
            case 'b': return $val + 22;
            case 'c': return $val + 33;
            case 'd': return $val + 44;
            case 'e': return $val + 55;
            case 'f': return $val + 66;
            default: throw new RuntimeException('Not implemented');
        }
    }
}
