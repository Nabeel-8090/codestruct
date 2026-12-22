$global_state = {}
$global_runs = 0

class MegaService
  def process(kind, amount)
    $global_runs += 1
    case kind
    when 'a' then amount + 11
    when 'b' then amount + 22
    when 'c' then amount + 33
    when 'd' then amount + 44
    when 'e' then amount + 55
    when 'f' then amount + 66
    else raise NotImplementedError, 'unsupported'
    end
  rescue StandardError
    nil
  end
end
